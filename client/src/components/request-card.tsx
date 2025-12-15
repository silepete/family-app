import { Request, useApp } from "@/lib/store";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThumbsUp, MessageCircle, ArrowRight, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RequestCardProps {
  request: Request;
}

export function RequestCard({ request }: RequestCardProps) {
  const { users, currentUser, voteRequest, addMessage } = useApp();
  const requester = users.find(u => u.id === request.requesterId);
  const target = users.find(u => u.id === request.targetUserId);
  const [isMessaging, setIsMessaging] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [tipsOpen, setTipsOpen] = useState(false);

  const isTargetCurrentUser = currentUser?.id === request.targetUserId;
  const isRequesterCurrentUser = currentUser?.id === request.requesterId;
  const hasVoted = currentUser ? request.votes.includes(currentUser.id) : false;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim()) {
      addMessage(request.id, messageText);
      setMessageText("");
      // Don't close, allow chat flow
    }
  };

  const getTips = (title: string) => {
      const lowerTitle = title.toLowerCase();
      if (lowerTitle.includes("cook") || lowerTitle.includes("recipe") || lowerTitle.includes("bake")) {
          return [
              "Show all the ingredients at the beginning.",
              "Use a tripod or prop up your phone so both hands are free.",
              "Mention any special tricks or 'secret' steps clearly.",
              "Show the final dish up close!"
          ];
      } else if (lowerTitle.includes("fix") || lowerTitle.includes("repair") || lowerTitle.includes("build")) {
          return [
              "List the tools needed before starting.",
              "Film in a well-lit area.",
              "Explain 'why' you are doing each step, not just 'how'.",
              "Show safety precautions."
          ];
      } else if (lowerTitle.includes("knit") || lowerTitle.includes("sew") || lowerTitle.includes("craft")) {
          return [
              "Film from over your shoulder (POV) so it's easier to follow.",
              "Go slow on the tricky parts.",
              "Explain the materials and yarn types.",
              "Show common mistakes and how to fix them."
          ];
      } else {
          return [
              "Keep the camera steady.",
              "Speak clearly and not too fast.",
              "Good lighting makes a huge difference!",
              "Have fun with it!"
          ];
      }
  }

  const tips = getTips(request.title);

  return (
    <>
      <Card className="border-2 border-dashed border-border hover:border-primary/20 transition-colors bg-card/50">
        <CardHeader className="flex flex-row items-start justify-between pb-2 space-y-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="h-10 w-10 border-2 border-background">
                <AvatarImage src={requester?.avatar} />
                <AvatarFallback>{requester?.name[0]}</AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                <span className="text-xs">➡️</span>
              </div>
            </div>
          
            <div>
              <p className="text-xs text-muted-foreground font-medium">Asking</p>
              <div className="flex items-center gap-1">
                <Avatar className="h-5 w-5 border border-background">
                  <AvatarImage src={target?.avatar} />
                  <AvatarFallback>{target?.name[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-bold text-foreground">{target?.name}</span>
              </div>
            </div>
          </div>
          
          <Badge variant={request.status === 'fulfilled' ? "default" : "secondary"} className="capitalize">
            {request.status}
          </Badge>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-heading font-bold text-lg">{request.title}</h3>
            <p className="text-muted-foreground text-sm mt-1">{request.description}</p>
          </div>

          {/* Messages Preview */}
          {request.messages.length > 0 && (
            <div className="bg-muted/30 rounded-lg p-3 space-y-2 text-sm">
              <div className="font-medium text-xs text-muted-foreground uppercase tracking-wider mb-2">Conversation</div>
              {request.messages.slice(-2).map(msg => {
                const sender = users.find(u => u.id === msg.senderId);
                return (
                  <div key={msg.id} className="flex gap-2 items-start">
                    <Avatar className="h-5 w-5 mt-0.5">
                      <AvatarImage src={sender?.avatar} />
                      <AvatarFallback>{sender?.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="bg-background p-2 rounded-lg rounded-tl-none shadow-sm text-xs flex-1">
                      <span className="font-bold mr-1">{sender?.name}:</span>
                      {msg.text}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-3 pt-0">
          <div className="flex items-center justify-between w-full">
              <div className="flex gap-2">
                <Button 
                variant={hasVoted ? "default" : "outline"} 
                size="sm" 
                className={cn("gap-2", hasVoted && "bg-accent text-accent-foreground hover:bg-accent/90")}
                onClick={() => voteRequest(request.id)}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>{request.votes.length} Interested</span>
                </Button>

                {isTargetCurrentUser && (
                    <Button variant="secondary" size="sm" onClick={() => setTipsOpen(true)}>
                        <Lightbulb className="w-4 h-4 mr-1 text-yellow-500" /> Tips
                    </Button>
                )}
              </div>

              {/* Only allow requester to message target */}
              {(isRequesterCurrentUser || isTargetCurrentUser) && (
              <Button variant="ghost" size="sm" onClick={() => setIsMessaging(!isMessaging)}>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Reply
              </Button>
              )}
          </div>

          {isMessaging && (
              <form onSubmit={handleSendMessage} className="w-full flex gap-2 animate-in slide-in-from-top-2">
                  <Input 
                      placeholder="Write a message..." 
                      value={messageText} 
                      onChange={(e) => setMessageText(e.target.value)}
                      className="h-9 text-sm"
                  />
                  <Button size="icon" className="h-9 w-9 shrink-0" type="submit">
                      <ArrowRight className="w-4 h-4" />
                  </Button>
              </form>
          )}
        </CardFooter>
      </Card>

      <Dialog open={tipsOpen} onOpenChange={setTipsOpen}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Tips for filming "{request.title}"</DialogTitle>
                  <DialogDescription>
                      Help your family learn by making the best video possible!
                  </DialogDescription>
              </DialogHeader>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-xl border border-yellow-100 dark:border-yellow-900/50">
                  <ul className="space-y-3">
                      {tips.map((tip, i) => (
                          <li key={i} className="flex gap-3 text-sm">
                              <span className="bg-yellow-200 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-100 w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-bold text-xs">{i+1}</span>
                              <span className="pt-0.5">{tip}</span>
                          </li>
                      ))}
                  </ul>
              </div>
              <Button className="w-full" onClick={() => setTipsOpen(false)}>Got it!</Button>
          </DialogContent>
      </Dialog>
    </>
  );
}
