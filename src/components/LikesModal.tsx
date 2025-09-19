
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

interface LikesModalProps {
  isOpen: boolean;
  onClose: () => void;
  likedBy: {
    id: string;
    name: string;
    profileImage?: string;
  }[];
}

const LikesModal: React.FC<LikesModalProps> = ({ isOpen, onClose, likedBy }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Likes</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh]">
          {likedBy && likedBy.length > 0 ? (
            <div className="space-y-4 py-2">
              {likedBy.map((user) => (
                <div key={user.id} className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.profileImage} />
                    <AvatarFallback>
                      {user.name?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{user.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">
              No likes yet
            </p>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default LikesModal;
