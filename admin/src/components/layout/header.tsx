import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function Header() {
  return (
    <header className="h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4 w-96">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="검색..."
            className="w-full pl-9 bg-background"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background" />
        </Button>
        
        <div className="items-center gap-2 flex">
            <span className="text-sm font-medium text-right hidden md:block">
              <div className="text-foreground">관리자</div>
              <div className="text-xs text-muted-foreground">admin@stardge.com</div>
            </span>
            <Avatar className="h-9 w-9 border cursor-pointer">
              <AvatarImage src="/avatars/01.png" alt="@shadcn" />
              <AvatarFallback>AD</AvatarFallback>
            </Avatar>
        </div>
      </div>
    </header>
  );
}
