"""
FastAPI server for LangGraph ReAct Agents
Exposes the agent as a REST API for integration with Next.js dashboard
"""

import os
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

from react_agent import run_agent, create_react_agent, DEFAULT_TOOLS

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

app = FastAPI(title="Forsythe LangGraph ReAct Agent API", version="1.0.0")

# CORS middleware for Next.js integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],  # Add your production domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================================
# Request/Response Models
# ============================================================================

class AgentRequest(BaseModel):
    query: str
    model_name: Optional[str] = "gemini-2.5-pro"
    temperature: Optional[float] = 0.7
    max_steps: Optional[int] = 10
    conversation_history: Optional[List[Dict[str, str]]] = None


class AgentResponse(BaseModel):
    success: bool
    response: str
    messages: Optional[List[Dict[str, Any]]] = None
    steps_taken: Optional[int] = None
    error: Optional[str] = None


# ============================================================================
# API Endpoints
# ============================================================================

@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "online",
        "service": "Forsythe LangGraph ReAct Agent API",
        "version": "1.0.0"
    }


@app.get("/health")
async def health_check():
    """Detailed health check."""
    gemini_key = os.getenv("GEMINI_API_KEY")
    return {
        "status": "healthy" if gemini_key else "unhealthy",
        "gemini_api_key_configured": bool(gemini_key),
        "available_tools": [tool.name for tool in DEFAULT_TOOLS]
    }


@app.post("/agent/run", response_model=AgentResponse)
async def run_agent_endpoint(request: AgentRequest):
    """
    Run the ReAct agent with a query.
    
    Example request:
    {
        "query": "What is the weather in Dallas, TX?",
        "model_name": "gemini-2.5-pro",
        "temperature": 0.7,
        "max_steps": 10
    }
    """
    try:
        # Convert conversation history if provided
        conversation_history = None
        if request.conversation_history:
            from langchain_core.messages import HumanMessage, AIMessage
            conversation_history = []
            for msg in request.conversation_history:
                if msg.get("role") == "user":
                    conversation_history.append(HumanMessage(content=msg.get("content", "")))
                elif msg.get("role") == "assistant":
                    conversation_history.append(AIMessage(content=msg.get("content", "")))
        
        # Run the agent
        result = run_agent(
            query=request.query,
            model_name=request.model_name,
            temperature=request.temperature,
            max_steps=request.max_steps,
            conversation_history=conversation_history
        )
        
        return AgentResponse(**result)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/agent/tools")
async def list_tools():
    """List all available tools for the agent."""
    return {
        "tools": [
            {
                "name": tool.name,
                "description": tool.description,
                "args_schema": tool.args_schema.schema() if hasattr(tool, 'args_schema') else {}
            }
            for tool in DEFAULT_TOOLS
        ]
    }


@app.get("/agent/graph")
async def get_graph_visualization():
    """Get graph visualization (returns Mermaid diagram)."""
    try:
        graph = create_react_agent()
        mermaid_diagram = graph.get_graph().draw_mermaid()
        return {
            "mermaid": mermaid_diagram,
            "nodes": ["llm", "tools"],
            "edges": [
                {"from": "llm", "to": "tools", "condition": "continue"},
                {"from": "tools", "to": "llm", "type": "direct"},
                {"from": "llm", "to": "END", "condition": "end"}
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# Run Server
# ============================================================================

if __name__ == "__main__":
    port = int(os.getenv("LANGGRAPH_AGENT_PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port)

