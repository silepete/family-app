import { useApp } from "@/lib/store";
import { VideoCard } from "@/components/video-card";
import { Input } from "@/components/ui/input";
import { Search, Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function Feed() {
  const { videos, addVideo, currentUser } = useApp();
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [customCategory, setCustomCategory] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
        title: "",
        description: "",
        category: "General",
        url: "",
        thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop" // Default placeholder
    }
  });

  const filteredVideos = videos.filter(v => 
    v.title.toLowerCase().includes(search.toLowerCase()) || 
    v.category.toLowerCase().includes(search.toLowerCase()) ||
    v.description.toLowerCase().includes(search.toLowerCase())
  );

  const onSubmit = (data: any) => {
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
      setOpen(false);
      reset();
      setPreviewUrl(null);
      setCustomCategory(false);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-heading font-bold text-foreground">Family Feed</h1>
           <p className="text-muted-foreground">See what everyone is up to today.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search videos..." 
                    className="pl-9 bg-white"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button className="shrink-0 gap-2 font-medium shadow-sm hover:shadow-md transition-all">
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Upload Video</span>
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Share a Video</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <Label>Video File</Label>
                            <div className="border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center text-center gap-2 hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => document.getElementById('video-upload')?.click()}>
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
                                        <p className="text-sm text-muted-foreground">Select a video from your device</p>
                                    </>
                                )}
                                <Input 
                                    type="file" 
                                    accept="video/*" 
                                    className="hidden" 
                                    id="video-upload"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const url = URL.createObjectURL(file);
                                            setPreviewUrl(url);
                                            // Mock thumbnail for now since we can't easily generate one
                                            setValue("thumbnail", "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop");
                                        }
                                    }}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Title</Label>
                            <Input {...register("title", { required: true })} placeholder="e.g. Grandma's Knitting Tutorial" />
                        </div>
                        <div className="space-y-2">
                            <Label>Category</Label>
                            {customCategory ? (
                                <div className="flex gap-2">
                                    <Input {...register("category", { required: true })} placeholder="Type new category..." />
                                    <Button type="button" variant="ghost" size="icon" onClick={() => {
                                        setCustomCategory(false);
                                        setValue("category", "General");
                                    }}>
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            ) : (
                                 <Select onValueChange={(val) => {
                                     if (val === "new") {
                                         setCustomCategory(true);
                                         setValue("category", "");
                                     } else {
                                         setValue("category", val);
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
                            <Input {...register("description")} placeholder="Tell us about this video..." />
                        </div>
                        <Button type="submit" className="w-full">Upload</Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVideos.map((video) => (
            <VideoCard key={video.id} video={video} />
        ))}
      </div>
      
      {filteredVideos.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
              <div className="text-4xl mb-4">📹</div>
              <p>No videos found. Be the first to upload one!</p>
          </div>
      )}
    </div>
  );
}
