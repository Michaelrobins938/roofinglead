"""
LangGraph ReAct Agent for Forsythe Dashboard
Implements ReAct (Reasoning and Acting) agents using LangGraph framework
"""

import os
from typing import Annotated, Sequence, TypedDict, Optional, Dict, Any
from datetime import datetime

from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, ToolMessage
from langchain_core.tools import tool
from langchain_core.runnables import RunnableConfig
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, END, add_messages
from pydantic import BaseModel, Field
import requests
from geopy.geocoders import Nominatim

# Initialize geolocator
geolocator = Nominatim(user_agent="forsythe-dashboard")

# Get API key from environment
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")


class AgentState(TypedDict):
    """The state of the ReAct agent."""
    messages: Annotated[Sequence[BaseMessage], add_messages]
    number_of_steps: int
    max_steps: int


# ============================================================================
# Tools for the ReAct Agent
# ============================================================================

class WeatherSearchInput(BaseModel):
    location: str = Field(description="The city and state, e.g., San Francisco, CA")
    date: str = Field(description="The forecasting date format (yyyy-mm-dd)")


@tool("get_weather_forecast", args_schema=WeatherSearchInput, return_direct=False)
def get_weather_forecast(location: str, date: str) -> Dict[str, Any]:
    """Retrieves the weather using Open-Meteo API for a given location (city) and a date (yyyy-mm-dd). 
    Returns a dictionary with the time and temperature for each hour."""
    try:
        location_obj = geolocator.geocode(location)
        if location_obj:
            response = requests.get(
                f"https://api.open-meteo.com/v1/forecast"
                f"?latitude={location_obj.latitude}"
                f"&longitude={location_obj.longitude}"
                f"&hourly=temperature_2m"
                f"&start_date={date}"
                f"&end_date={date}",
                timeout=10
            )
            data = response.json()
            if "hourly" in data:
                return {
                    "location": location,
                    "date": date,
                    "hourly_temperatures": {
                        time: temp for time, temp in zip(
                            data["hourly"]["time"], 
                            data["hourly"]["temperature_2m"]
                        )
                    }
                }
            return {"error": "No weather data available"}
        else:
            return {"error": f"Location '{location}' not found"}
    except Exception as e:
        return {"error": str(e)}


class BusinessSearchInput(BaseModel):
    business_name: str = Field(description="The name of the business to search for")
    location: Optional[str] = Field(default=None, description="City and state, e.g., Dallas, TX")


@tool("search_business", args_schema=BusinessSearchInput, return_direct=False)
def search_business(business_name: str, location: Optional[str] = None) -> Dict[str, Any]:
    """Search for business information using Google Places API or geocoding.
    Returns business details including name, address, phone, and location."""
    try:
        search_query = f"{business_name} {location}" if location else business_name
        location_obj = geolocator.geocode(search_query)
        
        if location_obj:
            return {
                "business_name": business_name,
                "address": location_obj.address,
                "latitude": location_obj.latitude,
                "longitude": location_obj.longitude,
                "found": True
            }
        else:
            return {
                "business_name": business_name,
                "found": False,
                "message": f"Business '{business_name}' not found"
            }
    except Exception as e:
        return {"error": str(e)}


class AccountAnalysisInput(BaseModel):
    account_id: str = Field(description="The account ID to analyze")
    analysis_type: str = Field(default="general", description="Type of analysis: general, pricing, conversion, or market")


@tool("analyze_account", args_schema=AccountAnalysisInput, return_direct=False)
def analyze_account(account_id: str, analysis_type: str = "general") -> Dict[str, Any]:
    """Analyze a Forsythe account and provide insights.
    This tool connects to the Forsythe dashboard API to get account data."""
    try:
        # This would connect to your Next.js API
        dashboard_url = os.getenv("DASHBOARD_API_URL", "http://localhost:3000")
        response = requests.get(
            f"{dashboard_url}/api/accounts/{account_id}",
            timeout=10
        )
        
        if response.ok:
            account_data = response.json()
            return {
                "account_id": account_id,
                "analysis_type": analysis_type,
                "account_data": account_data,
                "status": "success"
            }
        else:
            return {
                "account_id": account_id,
                "status": "error",
                "message": f"Failed to fetch account: {response.status_code}"
            }
    except Exception as e:
        return {
            "account_id": account_id,
            "status": "error",
            "message": str(e)
        }


# Default tools for the agent
DEFAULT_TOOLS = [get_weather_forecast, search_business, analyze_account]


# ============================================================================
# ReAct Agent Implementation
# ============================================================================

def create_react_agent(
    model_name: str = "gemini-2.5-pro",
    tools: list = None,
    temperature: float = 0.7,
    max_steps: int = 10
) -> StateGraph:
    """
    Create a ReAct agent using LangGraph.
    
    Args:
        model_name: Gemini model name to use
        tools: List of tools to bind to the agent
        temperature: Model temperature
        max_steps: Maximum number of steps the agent can take
    
    Returns:
        Compiled LangGraph StateGraph
    """
    if tools is None:
        tools = DEFAULT_TOOLS
    
    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY environment variable is required")
    
    # Initialize the LLM
    llm = ChatGoogleGenerativeAI(
        model=model_name,
        temperature=temperature,
        max_retries=2,
        google_api_key=GEMINI_API_KEY,
    )
    
    # Bind tools to the model
    model_with_tools = llm.bind_tools(tools)
    
    # Create a dictionary of tools by name for easy lookup
    tools_by_name = {tool.name: tool for tool in tools}
    
    # ========================================================================
    # Define Nodes
    # ========================================================================
    
    def call_model(state: AgentState, config: RunnableConfig) -> Dict[str, Any]:
        """Call the LLM with the current state."""
        messages = state["messages"]
        response = model_with_tools.invoke(messages, config)
        return {
            "messages": [response],
            "number_of_steps": state.get("number_of_steps", 0) + 1
        }
    
    def call_tool(state: AgentState) -> Dict[str, Any]:
        """Execute tool calls from the last message."""
        messages = state["messages"]
        last_message = messages[-1]
        
        outputs = []
        # Iterate over the tool calls in the last message
        for tool_call in last_message.tool_calls:
            tool_name = tool_call["name"]
            tool_args = tool_call["args"]
            
            # Get the tool by name
            if tool_name in tools_by_name:
                tool = tools_by_name[tool_name]
                try:
                    tool_result = tool.invoke(tool_args)
                    outputs.append(
                        ToolMessage(
                            content=str(tool_result) if not isinstance(tool_result, str) else tool_result,
                            name=tool_name,
                            tool_call_id=tool_call["id"],
                        )
                    )
                except Exception as e:
                    outputs.append(
                        ToolMessage(
                            content=f"Error executing tool {tool_name}: {str(e)}",
                            name=tool_name,
                            tool_call_id=tool_call["id"],
                        )
                    )
            else:
                outputs.append(
                    ToolMessage(
                        content=f"Tool {tool_name} not found",
                        name=tool_name,
                        tool_call_id=tool_call.get("id", "unknown"),
                    )
                )
        
        return {"messages": outputs}
    
    # ========================================================================
    # Define Edges
    # ========================================================================
    
    def should_continue(state: AgentState) -> str:
        """Determine whether to continue or end."""
        messages = state["messages"]
        number_of_steps = state.get("number_of_steps", 0)
        max_steps_limit = state.get("max_steps", max_steps)
        
        # Check if we've exceeded max steps
        if number_of_steps >= max_steps_limit:
            return "end"
        
        # If the last message is not a tool call, then we finish
        last_message = messages[-1]
        if not hasattr(last_message, 'tool_calls') or not last_message.tool_calls:
            return "end"
        
        # Otherwise, continue to tools
        return "continue"
    
    # ========================================================================
    # Build the Graph
    # ========================================================================
    
    workflow = StateGraph(AgentState)
    
    # Add nodes
    workflow.add_node("llm", call_model)
    workflow.add_node("tools", call_tool)
    
    # Set entry point
    workflow.set_entry_point("llm")
    
    # Add conditional edge after LLM
    workflow.add_conditional_edges(
        "llm",
        should_continue,
        {
            "continue": "tools",
            "end": END,
        },
    )
    
    # Add edge from tools back to LLM
    workflow.add_edge("tools", "llm")
    
    # Compile the graph
    return workflow.compile()


# ============================================================================
# Agent Runner
# ============================================================================

def run_agent(
    query: str,
    model_name: str = "gemini-2.5-pro",
    tools: list = None,
    temperature: float = 0.7,
    max_steps: int = 10,
    conversation_history: Optional[list] = None
) -> Dict[str, Any]:
    """
    Run the ReAct agent with a query.
    
    Args:
        query: User query
        model_name: Gemini model name
        tools: List of tools (uses default if None)
        temperature: Model temperature
        max_steps: Maximum steps
        conversation_history: Previous conversation messages
    
    Returns:
        Dictionary with final state and messages
    """
    # Create the agent
    graph = create_react_agent(
        model_name=model_name,
        tools=tools,
        temperature=temperature,
        max_steps=max_steps
    )
    
    # Prepare initial messages
    messages = []
    if conversation_history:
        messages.extend(conversation_history)
    messages.append(HumanMessage(content=query))
    
    # Initial state
    inputs = {
        "messages": messages,
        "number_of_steps": 0,
        "max_steps": max_steps
    }
    
    # Run the agent
    final_state = None
    all_messages = []
    
    try:
        for state in graph.stream(inputs, stream_mode="values"):
            final_state = state
            all_messages = state.get("messages", [])
            
            # Check if we should stop early
            if state.get("number_of_steps", 0) >= max_steps:
                break
        
        # Get the final response
        final_message = all_messages[-1] if all_messages else None
        response_text = final_message.content if final_message and hasattr(final_message, 'content') else "No response generated"
        
        return {
            "success": True,
            "response": response_text,
            "messages": [{"role": msg.__class__.__name__.lower().replace("message", ""), "content": msg.content if hasattr(msg, 'content') else str(msg)} for msg in all_messages],
            "steps_taken": final_state.get("number_of_steps", 0) if final_state else 0,
            "final_state": final_state
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "response": f"Error running agent: {str(e)}"
        }


# ============================================================================
# Main execution (for testing)
# ============================================================================

if __name__ == "__main__":
    # Example usage
    if not GEMINI_API_KEY:
        print("Error: GEMINI_API_KEY environment variable is required")
        exit(1)
    
    print("🤖 Forsythe ReAct Agent - Testing...")
    print("-" * 50)
    
    # Test query
    query = f"What is the weather in Dallas, TX on {datetime.today().strftime('%Y-%m-%d')}?"
    print(f"Query: {query}\n")
    
    result = run_agent(query, max_steps=5)
    
    if result["success"]:
        print(f"✅ Response: {result['response']}")
        print(f"📊 Steps taken: {result['steps_taken']}")
    else:
        print(f"❌ Error: {result.get('error', 'Unknown error')}")

