import { useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { users, login } = useApp();
  const [, setLocation] = useLocation();

  const handleLogin = (userId: string) => {
    login(userId);
    setLocation("/feed");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl mix-blend-multiply animate-pulse" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl mix-blend-multiply animate-pulse delay-700" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border-[1px] border-dashed border-primary/10 rounded-full animate-[spin_60s_linear_infinite]" />
      </div>

      <div className="max-w-md w-full p-4 relative z-10">
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-lg mb-6 rotate-3 hover:rotate-6 transition-transform">
             <span className="text-4xl">👨‍👩‍👧‍👦</span>
          </div>
          <h1 className="text-4xl font-heading font-bold text-foreground mb-2">FamilyCircle</h1>
          <p className="text-muted-foreground text-lg">Your private space to share memories, skills, and love.</p>
        </motion.div>

        <Card className="border-none shadow-xl bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
                <h2 className="text-center font-medium mb-6 text-sm uppercase tracking-widest text-muted-foreground">Select Profile to Enter</h2>
                <div className="grid grid-cols-2 gap-4">
                    {users.map((user, i) => (
                        <motion.div
                            key={user.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <Button 
                                variant="outline" 
                                className="w-full h-auto flex-col gap-3 py-6 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
                                onClick={() => handleLogin(user.id)}
                            >
                                <Avatar className="w-16 h-16 border-2 border-transparent group-hover:border-primary transition-colors">
                                    <AvatarImage src={user.avatar} />
                                    <AvatarFallback>{user.name[0]}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium text-base">{user.name}</span>
                            </Button>
                        </motion.div>
                    ))}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
