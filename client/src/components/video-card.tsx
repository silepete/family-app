import { Video, User } from "@/lib/store";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, Play, Share2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

interface VideoCardProps {
  video: Video;
  showOwner?: boolean;
}

export function VideoCard({ video, showOwner = true }: VideoCardProps) {
  const { users, toggleLikeVideo } = useApp();
  const owner = users.find((u) => u.id === video.userId);

  return (
    <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-all duration-300 group bg-card h-full flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Button size="icon" className="rounded-full bg-white/90 text-primary hover:bg-white hover:scale-110 transition-all shadow-lg">
            <Play className="w-5 h-5 ml-1 fill-current" />
          </Button>
        </div>
        <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-md text-white text-xs font-medium">
          {video.category}
        </div>
      </div>
      
      <CardContent className="p-4 flex-1">
        <h3 className="font-heading font-semibold text-lg leading-tight mb-2 line-clamp-2">
          {video.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {video.description}
        </p>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center justify-between border-t border-border/50 mt-auto bg-muted/20">
        {showOwner && owner ? (
          <Link href={`/profile/${owner.id}`}>
            <a className="flex items-center gap-2 group/author">
              <Avatar className="h-6 w-6 ring-1 ring-background group-hover/author:ring-primary transition-all">
                <AvatarImage src={owner.avatar} />
                <AvatarFallback>{owner.name[0]}</AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium text-muted-foreground group-hover/author:text-primary transition-colors">
                {owner.name}
              </span>
            </a>
          </Link>
        ) : (
          <div /> 
        )}
        
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-red-500"
            onClick={() => toggleLikeVideo(video.id)}
          >
            <Heart className={cn("w-4 h-4", video.likes > 0 && "fill-current text-red-500")} />
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums">{video.likes}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
