import { useApp } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Family() {
  const { users, currentUser, videos } = useApp();

  // Filter out current user if you only want to see OTHER family members, 
  // but usually "My Family" includes everyone. Let's keep everyone for now.
  const familyMembers = users;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">My Family</h1>
        <p className="text-muted-foreground">The whole gang is here.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {familyMembers.map((member, i) => {
          const memberVideos = videos.filter(v => v.userId === member.id);
          const isMe = currentUser?.id === member.id;

          return (
            <Link key={member.id} href={`/profile/${member.id}`}>
              <a className="block h-full">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="h-full"
                >
                  <Card className="h-full border-none shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-card hover:bg-accent/5 overflow-hidden group">
                    <CardContent className="p-6 flex flex-col items-center text-center gap-4 h-full">
                      <div className="relative">
                        <Avatar className="w-24 h-24 border-4 border-background shadow-md group-hover:scale-105 transition-transform duration-300">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback className="text-2xl">{member.name[0]}</AvatarFallback>
                        </Avatar>
                        {isMe && (
                          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                            YOU
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-1">
                        <h3 className="font-heading font-bold text-lg group-hover:text-primary transition-colors">
                          {member.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {memberVideos.length} {memberVideos.length === 1 ? 'Video' : 'Videos'}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </a>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
