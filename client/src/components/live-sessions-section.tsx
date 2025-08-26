import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { LiveSession } from "@shared/schema";

export default function LiveSessionsSection() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: sessions = [], isLoading } = useQuery<LiveSession[]>({
    queryKey: ["/api/live-sessions"],
  });

  const bookSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const res = await apiRequest("POST", `/api/live-sessions/${sessionId}/book`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Session Booked!",
        description: "You've successfully booked your seat.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/live-sessions"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Booking Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const upcomingSessions = sessions.slice(0, 2);

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string | Date) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'live':
        return (
          <div className="flex items-center">
            <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
            <span className="text-red-600 font-medium text-sm">LIVE</span>
          </div>
        );
      case 'scheduled':
        return (
          <div className="flex items-center">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
            <span className="text-blue-600 font-medium text-sm">SCHEDULED</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center">
            <div className="w-2 h-2 bg-gray-500 rounded-full mr-2"></div>
            <span className="text-gray-600 font-medium text-sm">{status?.toUpperCase() || 'UNKNOWN'}</span>
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Upcoming Live Sessions</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Join interactive live training sessions with expert instructors</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[...Array(2)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-6 bg-gray-200 rounded mb-4"></div>
                  <div className="h-16 bg-gray-200 rounded mb-4"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Upcoming Live Sessions</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">Join interactive live training sessions with expert instructors</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {upcomingSessions.map((session, index) => (
            <Card key={session.id} className="bg-white rounded-xl shadow-md overflow-hidden" data-testid={`card-live-session-${index}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    {getStatusBadge(session.status)}
                    <span className="text-gray-600 text-sm ml-4">
                      {formatDate(session.scheduledAt)} • {formatTime(session.scheduledAt)}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">{session.duration} min</div>
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-2" data-testid={`title-live-session-${index}`}>
                  {session.title}
                </h3>
                <p className="text-gray-600 mb-4">
                  {session.description}
                </p>
                
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 rounded-full bg-gray-300 mr-3 flex items-center justify-center">
                    <span className="text-sm font-medium">I</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium">Instructor</div>
                    <div className="text-xs text-gray-600">Expert Trainer</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    <span data-testid={`seats-${index}`}>Available seats: {session.maxAttendees}</span>
                  </div>
                  <div className="flex space-x-3">
                    <div className="text-lg font-bold text-gray-900" data-testid={`price-live-session-${index}`}>
                      ${session.price}
                    </div>
                    {user ? (
                      <Button
                        onClick={() => bookSessionMutation.mutate(session.id)}
                        disabled={bookSessionMutation.isPending}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        data-testid={`button-book-${index}`}
                      >
                        {bookSessionMutation.isPending ? "Booking..." : "Book Seat"}
                      </Button>
                    ) : (
                      <Link href="/auth">
                        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" data-testid={`button-login-book-${index}`}>
                          Book Seat
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {sessions.length === 0 && (
          <div className="text-center py-16">
            <div className="text-gray-400 text-lg">No live sessions scheduled at the moment.</div>
            <p className="text-gray-500 mt-2">Check back soon for upcoming sessions!</p>
          </div>
        )}

        <div className="text-center mt-12">
          <Link href="/live-sessions">
            <Button variant="outline" size="lg" data-testid="button-view-all-sessions">
              View All Sessions
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
