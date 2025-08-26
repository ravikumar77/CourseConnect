import { useQuery, useMutation } from "@tanstack/react-query";
import NavigationHeader from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, Video } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { LiveSession } from "@shared/schema";

export default function LiveSessions() {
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
        return <Badge variant="destructive">LIVE</Badge>;
      case 'scheduled':
        return <Badge variant="default">SCHEDULED</Badge>;
      case 'completed':
        return <Badge variant="secondary">COMPLETED</Badge>;
      default:
        return <Badge variant="outline">{status?.toUpperCase() || 'UNKNOWN'}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Live Training Sessions</h1>
          <p className="text-lg text-gray-600">Join interactive live training sessions with expert instructors</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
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
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sessions.map((session) => (
              <Card key={session.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-200" data-testid={`card-session-${session.id}`}>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-2">
                    {getStatusBadge(session.status)}
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{session.duration} min</span>
                    </div>
                  </div>
                  <CardTitle className="text-xl" data-testid={`text-session-title-${session.id}`}>
                    {session.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent>
                  <p className="text-gray-600 mb-4">
                    {session.description}
                  </p>
                  
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center text-gray-500">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>
                        {formatDate(session.scheduledAt)} • {formatTime(session.scheduledAt)}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-gray-500">
                      <Users className="w-4 h-4 mr-2" />
                      <span>Available seats: {session.maxAttendees}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-500">
                      <Video className="w-4 h-4 mr-2" />
                      <span>Instructor: {session.instructorId}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-gray-900" data-testid={`text-session-price-${session.id}`}>
                      ${session.price}
                    </div>
                    
                    {user ? (
                      <Button
                        onClick={() => bookSessionMutation.mutate(session.id)}
                        disabled={bookSessionMutation.isPending || session.status === 'completed'}
                        data-testid={`button-book-session-${session.id}`}
                      >
                        {bookSessionMutation.isPending ? "Booking..." : 
                         session.status === 'live' ? "Join Session" : 
                         session.status === 'completed' ? "Completed" : "Book Seat"}
                      </Button>
                    ) : (
                      <Button asChild>
                        <a href="/auth" data-testid={`button-login-to-book-${session.id}`}>Login to Book</a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {sessions.length === 0 && !isLoading && (
          <div className="text-center py-16">
            <div className="text-gray-400 text-lg">No live sessions scheduled at the moment.</div>
            <p className="text-gray-500 mt-2">Check back soon for upcoming sessions!</p>
          </div>
        )}
      </div>
    </div>
  );
}
