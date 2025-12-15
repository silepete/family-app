import { useApp } from "@/lib/store";
import { VideoCard } from "@/components/video-card";
import { RequestCard } from "@/components/request-card";
import { useRoute } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";

export default function Profile() {
  const [, params] = useRoute("/profile/:id");
  const { users, videos, requests } = useApp();
  const userId = params?.id;
  const user = users.find(u => u.id === userId);
  const [search, setSearch] = useState("");

  if (!user) return <div>User not found</div>;

  const userVideos = videos.filter(v => 
      v.userId === user.id && 
      (v.title.toLowerCase().includes(search.toLowerCase()) || v.category.toLowerCase().includes(search.toLowerCase()))
  );
  
  const userRequests = requests.filter(r => r.targetUserId === user.id);

  // Group videos by category for the "Pinterest" style list
  const categories = Array.from(new Set(userVideos.map(v => v.category)));

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="bg-card rounded-3xl p-8 shadow-sm border border-border flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-primary/20 to-secondary/20" />
        
        <Avatar className="w-32 h-32 border-4 border-background shadow-xl z-10">
          <AvatarImage src={user.avatar} />
          <AvatarFallback>{user.name[0]}</AvatarFallback>
        </Avatar>
        
        <div className="text-center md:text-left pt-2 z-10">
            <h1 className="text-3xl font-heading font-bold">{user.name}</h1>
            <p className="text-muted-foreground">Member of The Andersons</p>
            <div className="flex gap-4 mt-4 justify-center md:justify-start">
                <div className="text-center">
                    <div className="font-bold text-xl">{userVideos.length}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">Videos</div>
                </div>
                <div className="text-center">
                    <div className="font-bold text-xl">{userRequests.length}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">Requests</div>
                </div>
            </div>
        </div>
      </div>

      <Tabs defaultValue="videos" className="w-full">
        <div className="flex items-center justify-between mb-6">
            <TabsList className="bg-background border border-border shadow-sm">
                <TabsTrigger value="videos">Videos</TabsTrigger>
                <TabsTrigger value="requests">Active Requests</TabsTrigger>
            </TabsList>
            
            <div className="relative w-48 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input 
                    placeholder="Search in profile..." 
                    className="pl-9 h-9 text-sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
        </div>

        <TabsContent value="videos" className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
            {categories.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">No videos yet.</div>
            )}
            
            {categories.map(category => (
                <div key={category}>
                    <h3 className="font-heading font-semibold text-xl mb-4 flex items-center gap-2">
                        <span className="w-2 h-8 bg-secondary rounded-full inline-block" />
                        {category}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {userVideos.filter(v => v.category === category).map(video => (
                            <VideoCard key={video.id} video={video} showOwner={false} />
                        ))}
                    </div>
                </div>
            ))}
        </TabsContent>
        
        <TabsContent value="requests" className="animate-in fade-in slide-in-from-bottom-2">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userRequests.map(req => (
                    <RequestCard key={req.id} request={req} />
                ))}
                {userRequests.length === 0 && (
                    <div className="col-span-full text-center py-10 text-muted-foreground">
                        No active requests for {user.name}.
                    </div>
                )}
             </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
