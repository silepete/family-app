import { useApp } from "@/lib/store";
import { VideoCard } from "@/components/video-card";
import { RequestCard } from "@/components/request-card";
import { useRoute } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Edit, Camera, Plus, X } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Profile() {
  const [, params] = useRoute("/profile/:id");
  const { users, videos, requests, currentUser, updateUser, addVideo } = useApp();
  const userId = params?.id;
  const user = users.find(u => u.id === userId);
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [customCategory, setCustomCategory] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { register: registerProfile, handleSubmit: handleSubmitProfile, setValue: setValueProfile, watch: watchProfile } = useForm({
    values: {
      name: user?.name || "",
      avatar: user?.avatar || "",
    }
  });

  const { register: registerVideo, handleSubmit: handleSubmitVideo, reset: resetVideo, setValue: setValueVideo } = useForm({
    defaultValues: {
        title: "",
        description: "",
        category: "General",
        url: "",
        thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop"
    }
  });

  if (!user) return <div>User not found</div>;

  const isCurrentUser = currentUser?.id === user.id;

  const userVideos = videos.filter(v => 
      v.userId === user.id && 
      (v.title.toLowerCase().includes(search.toLowerCase()) || v.category.toLowerCase().includes(search.toLowerCase()))
  );
  
  const userRequests = requests.filter(r => r.targetUserId === user.id);

  // Group videos by category
  const categories = Array.from(new Set(userVideos.map(v => v.category)));
  
  const onUpdateProfile = (data: any) => {
    if (!currentUser) return;
    updateUser(currentUser.id, data);
    toast({ title: "Profile Updated", description: "Your changes have been saved." });
    setEditOpen(false);
  };

  const onUploadVideo = (data: any) => {
      if(!currentUser) return;
      
      const videoUrl = previewUrl || data.url;
      
      if (!videoUrl) {
        toast({ title: "Error", description: "Please upload a video file.", variant: "destructive" });
        return;
      }

      addVideo({
          ...data,
          url: videoUrl,
          userId: currentUser.id,
      });
      toast({
          title: "Video Uploaded!",
          description: "Your family can now see your new video.",
      });
      setUploadOpen(false);
      resetVideo();
      setPreviewUrl(null);
      setCustomCategory(false);
  }

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="bg-card rounded-3xl p-8 shadow-sm border border-border flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-primary/20 to-secondary/20" />
        
        <div className="relative z-10">
           <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
            <AvatarImage src={user.avatar} className="object-cover" />
            <AvatarFallback>{user.name[0]}</AvatarFallback>
          </Avatar>
          {isCurrentUser && (
            <Button 
              size="icon" 
              className="absolute bottom-0 right-0 rounded-full shadow-md w-8 h-8" 
              onClick={() => setEditOpen(true)}
            >
              <Edit className="w-4 h-4" />
            </Button>
          )}
        </div>
        
        <div className="text-center md:text-left pt-2 z-10 flex-1">
            <div className="flex flex-col md:flex-row md:items-center gap-2 mb-1">
              <h1 className="text-3xl font-heading font-bold">{user.name}</h1>
              {isCurrentUser && (
                 <>
                  <Dialog open={editOpen} onOpenChange={setEditOpen}>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="space-y-4 pt-4">
                          <div className="space-y-2">
                            <Label>Name</Label>
                            <Input {...registerProfile("name", { required: true })} />
                          </div>
                          <div className="space-y-2">
                            <Label>Profile Photo</Label>
                            <div className="flex gap-4 items-center">
                              <Avatar className="w-16 h-16 border-2 border-border">
                                <AvatarImage src={watchProfile("avatar") || user.avatar} />
                                <AvatarFallback>{user.name[0]}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1 space-y-2">
                                  <div className="flex gap-2">
                                    <Input 
                                      type="file" 
                                      accept="image/*"
                                      className="hidden" 
                                      id="avatar-upload-profile"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          const url = URL.createObjectURL(file);
                                          setValueProfile("avatar", url);
                                        }
                                      }}
                                    />
                                    <Button type="button" variant="outline" onClick={() => document.getElementById('avatar-upload-profile')?.click()}>
                                      <Camera className="w-4 h-4 mr-2" />
                                      Upload Photo
                                    </Button>
                                    <Button type="button" variant="ghost" size="icon" onClick={() => setValueProfile("avatar", `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`)}>
                                      <span className="text-xl">🎲</span>
                                    </Button>
                                  </div>
                                  <p className="text-xs text-muted-foreground">Upload from your device or roll the dice.</p>
                              </div>
                            </div>
                          </div>
                          <Button type="submit" className="w-full">Save Changes</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                  
                  {/* Upload Video Dialog */}
                   <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                    <DialogTrigger asChild>
                       <Button size="sm" variant="secondary" className="gap-2 shadow-sm">
                         <Plus className="w-3.5 h-3.5" /> Upload Video
                       </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add to your Profile</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmitVideo(onUploadVideo)} className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label>Video File</Label>
                                <div className="border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center text-center gap-2 hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => document.getElementById('video-upload-profile')?.click()}>
                                    {previewUrl ? (
                                        <div className="w-full aspect-video bg-black rounded-lg overflow-hidden relative group">
                                            <video src={previewUrl} className="w-full h-full object-cover" controls />
                                            <Button type="button" variant="secondary" size="sm" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => {
                                                e.stopPropagation();
                                                setPreviewUrl(null);
                                            }}>
                                                Change Video
                                            </Button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                                                <Plus className="w-6 h-6" />
                                            </div>
                                            <p className="font-medium">Tap to upload video</p>
                                        </>
                                    )}
                                    <Input 
                                        type="file" 
                                        accept="video/*" 
                                        className="hidden" 
                                        id="video-upload-profile"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const url = URL.createObjectURL(file);
                                                setPreviewUrl(url);
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Title</Label>
                                <Input {...registerVideo("title", { required: true })} placeholder="Video Title" />
                            </div>
                            <div className="space-y-2">
                                <Label>Category</Label>
                                {customCategory ? (
                                    <div className="flex gap-2">
                                        <Input {...registerVideo("category", { required: true })} placeholder="Type new category..." />
                                        <Button type="button" variant="ghost" size="icon" onClick={() => {
                                            setCustomCategory(false);
                                            setValueVideo("category", "General");
                                        }}>
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ) : (
                                     <Select onValueChange={(val) => {
                                         if (val === "new") {
                                             setCustomCategory(true);
                                             setValueVideo("category", "");
                                         } else {
                                             setValueVideo("category", val);
                                         }
                                     }} defaultValue="General">
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="General">General</SelectItem>
                                            <SelectItem value="Recipes">Recipes</SelectItem>
                                            <SelectItem value="Talents">Talents</SelectItem>
                                            <SelectItem value="Home Skills">Home Skills</SelectItem>
                                            <SelectItem value="Memories">Memories</SelectItem>
                                            <SelectItem value="new" className="font-semibold text-primary">
                                                + Create New Category
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Input {...registerVideo("description")} placeholder="Tell us about this video..." />
                            </div>
                            <Button type="submit" className="w-full">Upload</Button>
                        </form>
                    </DialogContent>
                  </Dialog>
                 </>
              )}
            </div>
            <p className="text-muted-foreground">Member of The Andersons</p>
            
            <div className="flex gap-6 mt-6 justify-center md:justify-start">
                <div className="text-center">
                    <div className="font-bold text-2xl font-heading text-primary">{userVideos.length}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Videos</div>
                </div>
                <div className="text-center">
                    <div className="font-bold text-2xl font-heading text-secondary-foreground/70">{userRequests.length}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Requests</div>
                </div>
            </div>
        </div>
      </div>

      <Tabs defaultValue="videos" className="w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <TabsList className="bg-muted/50 border border-border/50 p-1 rounded-xl h-auto self-start">
                <TabsTrigger value="videos" className="rounded-lg px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">Videos</TabsTrigger>
                <TabsTrigger value="requests" className="rounded-lg px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">Requests</TabsTrigger>
            </TabsList>
            
            <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input 
                    placeholder="Search this profile..." 
                    className="pl-9 h-10 bg-background border-border/60 focus:bg-white transition-colors"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
        </div>

        <TabsContent value="videos" className="animate-in fade-in slide-in-from-bottom-2 space-y-6">
            {categories.length === 0 && (
                <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border">
                   <div className="text-4xl mb-4 opacity-50">📹</div>
                   <p className="text-muted-foreground">No videos uploaded yet.</p>
                   {isCurrentUser && (
                       <Button className="mt-4" onClick={() => setUploadOpen(true)}>Upload Your First Video</Button>
                   )}
                </div>
            )}

            {/* Category Tabs for Videos */}
            {categories.length > 0 && (
              <Tabs defaultValue={categories[0]} className="w-full">
                 <div className="overflow-x-auto pb-2 scrollbar-hide">
                    <TabsList className="bg-transparent h-auto p-0 gap-2 w-max">
                      {categories.map(category => (
                        <TabsTrigger 
                          key={category} 
                          value={category}
                          className="rounded-full border border-border bg-background px-4 py-1.5 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary transition-all shadow-sm"
                        >
                          {category}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                 </div>

                 {categories.map(category => (
                   <TabsContent key={category} value={category} className="mt-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {userVideos.filter(v => v.category === category).map(video => (
                              <VideoCard key={video.id} video={video} showOwner={false} />
                          ))}
                      </div>
                   </TabsContent>
                 ))}
              </Tabs>
            )}
        </TabsContent>
        
        <TabsContent value="requests" className="animate-in fade-in slide-in-from-bottom-2">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userRequests.map(req => (
                    <RequestCard key={req.id} request={req} />
                ))}
                {userRequests.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border">
                        <div className="text-4xl mb-4 opacity-50">📫</div>
                        <p className="text-muted-foreground">No active requests for {user.name}.</p>
                    </div>
                )}
             </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
