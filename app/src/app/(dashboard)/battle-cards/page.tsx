"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface BattleCard {
  id: string;
  title: string;
  cardType: string;
  competitor: string | null;
  category: string | null;
  content: string;
  talkingPoints: string[];
  successRate: number | null;
  usageCount: number;
}

export default function BattleCardsPage() {
  const [cards, setCards] = useState<BattleCard[]>([]);
  const [filter, setFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCards();
  }, [filter]);

  async function fetchCards() {
    try {
      setLoading(true);
      const url = filter ? `/api/battle-cards?cardType=${filter}` : "/api/battle-cards";
      const res = await fetch(url);
      
      if (!res.ok) {
        throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
      }
      
      const data = await res.json();
      
      // Ensure data is an array before setting state
      if (Array.isArray(data)) {
        // Ensure talkingPoints is always an array (in case it's null or undefined)
        const processedCards = data.map(card => ({
          ...card,
          talkingPoints: Array.isArray(card.talkingPoints) ? card.talkingPoints : []
        }));
        setCards(processedCards);
      } else {
        console.error("API did not return an array:", data);
        setCards([]); // Set to empty array if not an array
      }
    } catch (error) {
      console.error("Failed to fetch battle cards:", error);
      setCards([]); // Set to empty array on error
    } finally {
      setLoading(false);
    }
  }

  async function markAsUsed(cardId: string, won: boolean) {
    try {
      await fetch(`/api/battle-cards/${cardId}/use`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ won }),
      });
      fetchCards();
    } catch (error) {
      console.error("Failed to mark card as used:", error);
    }
  }

  const categories = ["COMPETITOR", "OBJECTION", "FEATURE", "PRICING"];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">⚔️ Battle Cards</h1>
        <p className="text-gray-600">Competitive intel, objection handlers, and winning plays</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <Button
          variant={filter === null ? "default" : "outline"}
          onClick={() => setFilter(null)}
          size="sm"
        >
          All
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={filter === cat ? "default" : "outline"}
            onClick={() => setFilter(cat)}
            size="sm"
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* Battle Cards */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-20 bg-gray-100 rounded"></div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {Array.isArray(cards) 
            ? cards.length > 0
              ? cards.map((card) => (
                  <Card key={card.id} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold">{card.title}</h3>
                          {card.competitor && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
                              vs. {card.competitor}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <span className="text-xs px-2 py-0.5 bg-gray-100 rounded">{card.cardType}</span>
                          {card.category && (
                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                              {card.category}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {card.successRate !== null && (
                          <div className="text-sm font-medium text-green-600">
                            {card.successRate.toFixed(0)}% win rate
                          </div>
                        )}
                        <div className="text-xs text-gray-500">{card.usageCount} times used</div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="prose prose-sm max-w-none mb-4">
                      <div className="whitespace-pre-wrap">{card.content}</div>
                    </div>

                    {/* Talking Points */}
                    {card.talkingPoints && Array.isArray(card.talkingPoints) && card.talkingPoints.length > 0 && (
                      <div className="mb-4">
                        <div className="text-xs font-medium text-gray-500 mb-2">KEY TALKING POINTS:</div>
                        <ul className="space-y-1">
                          {card.talkingPoints.map((point, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <span className="text-blue-500">•</span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 pt-3 border-t">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(card.content);
                          alert("Copied to clipboard!");
                        }}
                      >
                        📋 Copy
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markAsUsed(card.id, true)}
                        className="text-green-600"
                      >
                        ✅ Used & Won
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markAsUsed(card.id, false)}
                      >
                        Used (didn't win)
                      </Button>
                    </div>
                  </Card>
                ))
              : (
                <Card className="p-12 text-center">
                  <div className="text-gray-500">No battle cards found</div>
                </Card>
              )
            : null
          }
        </div>
      )}
    </div>
  );
}
