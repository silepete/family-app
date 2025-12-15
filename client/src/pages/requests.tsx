import { useApp } from "@/lib/store";
import { RequestCard } from "@/components/request-card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Requests() {
  const { requests, users, currentUser, addRequest } = useApp();
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { register, handleSubmit, setValue, reset, watch } = useForm();
  
  const selectedTargetId = watch("targetUserId");
  const selectedTarget = users.find(u => u.id === selectedTargetId);

  const onSubmit = (data: any) => {
      if (!currentUser) return;
      addRequest({
          title: data.title,
          description: data.description,
          targetUserId: data.targetUserId,
          requesterId: currentUser.id,
      });
      toast({
          title: "Request Sent!",
          description: "Hopefully they'll make that video soon!",
      });
      setOpen(false);
      reset();
  }

  return (
    <div className="space-y-8">
       <div className="flex items-center justify-between">
        <div>
           <h1 className="text-3xl font-heading font-bold text-foreground">Video Requests</h1>
           <p className="text-muted-foreground">See what the family wants to learn.</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 shadow-sm">
                    <Plus className="w-4 h-4" />
                    Request Video
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Request a Video</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                     <div className="space-y-2">
                        <Label>Who are you asking?</Label>
                         <Select onValueChange={(val) => setValue("targetUserId", val)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Family Member" />
                            </SelectTrigger>
                            <SelectContent>
                                {users.filter(u => u.id !== currentUser?.id).map(u => (
                                    <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>What should they make?</Label>
                        <Input {...register("title", { required: true })} placeholder="e.g. How to change a tire" />
                    </div>
                    <div className="space-y-2">
                        <Label>
                            {selectedTarget 
                                ? `Tell ${selectedTarget.name.split(' ')[0]} why you are requesting this video` 
                                : "Tell them why you are requesting this video"
                            }
                        </Label>
                        <Textarea {...register("description")} placeholder="I really need to know this..." />
                    </div>
                    <Button type="submit" className="w-full">Send Request</Button>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
        ))}
      </div>
    </div>
  );
}
