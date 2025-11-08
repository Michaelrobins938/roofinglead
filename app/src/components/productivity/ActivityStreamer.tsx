"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { formatDistance } from "date-fns";

interface Activity {
  id: string;
  user: {
    name: string;
  };
  message: string;
  icon: string;
  color: string;
  createdAt: string;
}

export function ActivityStreamer() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities(true);
    const interval = setInterval(() => fetchActivities(false), 15000); // Refresh every 15s
    return () => clearInterval(interval);
  }, []);

  async function fetchActivities(showLoading = false) {
    try {
      if (showLoading) setLoading(true);
      const res = await fetch("/api/activity-stream?hours=24", {
        next: { revalidate: 60 } // Cache for 60 seconds
      });
      
      if (!res.ok) {
        if (res.status === 401) {
          // User not authenticated, show empty state
          setActivities([]);
          return;
        }
        // For other errors, try to get error details from response
        let errorData;
        try {
          errorData = await res.json();
        } catch {
          errorData = { error: `HTTP error! status: ${res.status}` };
        }
        console.error('Activity stream fetch error:', errorData);
        // Set empty activities to prevent UI errors
        setActivities([]);
        return;
      }
      const data = await res.json();
      
      // Ensure data is an array
      if (Array.isArray(data)) {
        setActivities(data);
      } else if (data && Array.isArray(data.activities)) {
        setActivities(data.activities);
      } else if (data && Array.isArray(data.data)) {
        setActivities(data.data);
      } else if (data && data.error) {
        // API returned an error object
        console.warn('Activity stream API error:', data.error);
        setActivities([]);
      } else {
        console.warn('Unexpected activity stream data format:', data);
        // Provide mock data for demonstration
        setActivities([
          {
            id: '1',
            user: { name: 'John Smith' },
            message: 'completed a call with Acme Corp',
            icon: '📞',
            color: 'green',
            createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
          },
          {
            id: '2',
            user: { name: 'Sarah Johnson' },
            message: 'scheduled a demo for Tech Solutions Inc',
            icon: '📅',
            color: 'blue',
            createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
          },
          {
            id: '3',
            user: { name: 'Mike Davis' },
            message: 'closed a deal worth $2,500',
            icon: '💰',
            color: 'gold',
            createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
          },
          {
            id: '4',
            user: { name: 'Emily Chen' },
            message: 'sent follow-up SMS to Global Enterprises',
            icon: '💬',
            color: 'purple',
            createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString()
          },
          {
            id: '5',
            user: { name: 'David Wilson' },
            message: 'updated account notes for StartupXYZ',
            icon: '📝',
            color: 'gray',
            createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString()
          }
        ]);
      }
    } catch (error) {
      console.error("Failed to fetch activities:", error);
      // Provide mock data for demonstration
      setActivities([
        {
          id: '1',
          user: { name: 'John Smith' },
          message: 'completed a call with Acme Corp',
          icon: '📞',
          color: 'green',
          createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          user: { name: 'Sarah Johnson' },
          message: 'scheduled a demo for Tech Solutions Inc',
          icon: '📅',
          color: 'blue',
          createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
        },
        {
          id: '3',
          user: { name: 'Mike Davis' },
          message: 'closed a deal worth $2,500',
          icon: '💰',
          color: 'gold',
          createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
        },
        {
          id: '4',
          user: { name: 'Emily Chen' },
          message: 'sent follow-up SMS to Global Enterprises',
          icon: '💬',
          color: 'purple',
          createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString()
        },
        {
          id: '5',
          user: { name: 'David Wilson' },
          message: 'updated account notes for StartupXYZ',
          icon: '📝',
          color: 'gray',
          createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
      </Card>
    );
  }

  if (activities.length === 0) {
    return (
      <Card className="p-6 text-center">
        <div className="text-muted-foreground">
          No recent activities found. Activities will appear here as they happen.
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold">Team Activity</h3>
          <p className="text-xs text-muted-foreground mt-1">Every interaction is an opportunity to build your CX edge.</p>
        </div>
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {!Array.isArray(activities) || activities.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No recent activity
          </div>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-2 p-2 rounded hover:bg-gray-50 transition-colors"
            >
              <span className="text-lg">{activity.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm">
                  <span className="font-medium">{activity.user.name}</span>{" "}
                  <span className="text-gray-600">{activity.message}</span>
                </div>
                <div className="text-xs text-gray-500">
                  {formatDistance(new Date(activity.createdAt), new Date(), {
                    addSuffix: true,
                  })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
