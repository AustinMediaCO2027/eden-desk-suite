import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SignInPromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action?: string;
}

export const SignInPromptDialog = ({ open, onOpenChange, action = "continue" }: SignInPromptDialogProps) => {
  const navigate = useNavigate();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sign in to {action}</DialogTitle>
          <DialogDescription>Private owner sign-in is required to save, download, or send business documents.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => navigate("/")}>Sign in</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const useAuthGate = (action?: string) => {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const requireAuth = useCallback((fn: () => void) => {
    if (!user && !loading) {
      setOpen(true);
      return;
    }
    fn();
  }, [user, loading]);
  const gateDialog = <SignInPromptDialog open={open} onOpenChange={setOpen} action={action} />;
  return { isGuest: !user && !loading, requireAuth, gateDialog, promptSignIn: () => setOpen(true) };
};
