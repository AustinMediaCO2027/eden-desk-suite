import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCompany } from "@/hooks/useCompany";
import { useToast } from "@/hooks/use-toast";

export interface Folder {
  id: string;
  user_id: string;
  name: string;
  parent_id: string | null;
  created_at: string;
}

export interface UserFile {
  id: string;
  user_id: string;
  folder_id: string | null;
  file_name: string;
  file_size: number;
  file_type: string;
  storage_path: string;
  share_token: string | null;
  share_expiry: string | null;
  created_at: string;
}

const DEFAULT_FOLDERS = ["Invoices", "Quotes", "Contracts", "General"];

export const useFileManager = () => {
  const { user } = useAuth();
  const { selectedCompany } = useCompany();
  const { toast } = useToast();
  const [folders, setFolders] = useState<Folder[]>([]);
  const [files, setFiles] = useState<UserFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const storageUsed = files.reduce((sum, file) => sum + Number(file.file_size || 0), 0);

  const fetchData = useCallback(async () => {
    if (!user || !selectedCompany) return;
    setLoading(true);
    const [foldersRes, filesRes] = await Promise.all([
      supabase.from("folders").select("*").eq("user_id", user.id).eq("company_id", selectedCompany.id).order("name"),
      supabase.from("user_files").select("*").eq("user_id", user.id).eq("company_id", selectedCompany.id).order("created_at", { ascending: false }),
    ]);
    if (foldersRes.data) setFolders(foldersRes.data as unknown as Folder[]);
    if (filesRes.data) setFiles(filesRes.data as unknown as UserFile[]);
    setLoading(false);
  }, [user, selectedCompany?.id]);

  const ensureDefaultFolders = useCallback(async () => {
    if (!user || !selectedCompany) return;
    const { data: existing } = await supabase
      .from("folders")
      .select("name")
      .eq("user_id", user.id)
      .eq("company_id", selectedCompany.id);
    const existingNames = (existing || []).map((folder) => folder.name);
    const missing = DEFAULT_FOLDERS.filter((name) => !existingNames.includes(name));
    if (missing.length) {
      await supabase.from("folders").insert(missing.map((name) => ({ user_id: user.id, company_id: selectedCompany.id, name })));
      await fetchData();
    }
  }, [user, selectedCompany?.id, fetchData]);

  useEffect(() => {
    void fetchData().then(() => ensureDefaultFolders());
  }, [fetchData, ensureDefaultFolders]);

  const createFolder = async (name: string, parentId?: string) => {
    if (!user || !selectedCompany) return;
    const { error } = await supabase.from("folders").insert({
      user_id: user.id,
      company_id: selectedCompany.id,
      name,
      parent_id: parentId || null,
    });
    if (error) toast({ title: "Error creating folder", variant: "destructive" });
    else await fetchData();
  };

  const renameFolder = async (id: string, name: string) => {
    const { error } = await supabase.from("folders").update({ name }).eq("id", id);
    if (!error) await fetchData();
  };

  const deleteFolder = async (id: string) => {
    const folderFiles = files.filter((file) => file.folder_id === id);
    for (const file of folderFiles) await deleteFile(file.id);
    await supabase.from("folders").delete().eq("id", id);
    await fetchData();
  };

  const uploadFile = async (file: File, folderId?: string) => {
    if (!user || !selectedCompany) return;
    if (file.size > 20 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 20MB per file", variant: "destructive" });
      return;
    }

    setUploading(true);
    setUploadProgress(10);
    const path = `${user.id}/${selectedCompany.id}/${Date.now()}_${file.name}`;
    const { error: storageError } = await supabase.storage.from("user-files").upload(path, file);
    setUploadProgress(60);
    if (storageError) {
      toast({ title: "Upload failed", description: storageError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { error: dbError } = await supabase.from("user_files").insert({
      user_id: user.id,
      company_id: selectedCompany.id,
      folder_id: folderId || null,
      file_name: file.name,
      file_size: file.size,
      file_type: file.type,
      storage_path: path,
    });
    setUploadProgress(80);
    if (dbError) toast({ title: "Error saving file record", description: dbError.message, variant: "destructive" });

    setUploadProgress(100);
    setTimeout(() => {
      setUploading(false);
      setUploadProgress(0);
    }, 500);
    await fetchData();
  };

  const deleteFile = async (fileId: string) => {
    const file = files.find((item) => item.id === fileId);
    if (!file) return;
    await supabase.storage.from("user-files").remove([file.storage_path]);
    await supabase.from("user_files").delete().eq("id", fileId);
    await fetchData();
  };

  const renameFile = async (fileId: string, newName: string) => {
    await supabase.from("user_files").update({ file_name: newName }).eq("id", fileId);
    await fetchData();
  };

  const moveFile = async (fileId: string, folderId: string | null) => {
    await supabase.from("user_files").update({ folder_id: folderId }).eq("id", fileId);
    await fetchData();
  };

  const downloadFile = async (file: UserFile) => {
    const { data } = await supabase.storage.from("user-files").download(file.storage_path);
    if (data) {
      const url = URL.createObjectURL(data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = file.file_name;
      anchor.click();
      URL.revokeObjectURL(url);
    }
  };

  const shareFile = async (fileId: string, expiryDays: number = 7) => {
    const token = crypto.randomUUID().replace(/-/g, "");
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + expiryDays);
    await supabase.from("user_files").update({ share_token: token, share_expiry: expiry.toISOString() }).eq("id", fileId);
    await fetchData();
    return token;
  };

  const revokeShare = async (fileId: string) => {
    await supabase.from("user_files").update({ share_token: null, share_expiry: null }).eq("id", fileId);
    await fetchData();
  };

  return {
    folders,
    files,
    loading,
    uploading,
    uploadProgress,
    hasAccess: true,
    storageUsed,
    totalStorageLimit: 0,
    baseStorageLimit: 0,
    addOnStorage: 0,
    currentPlan: "private",
    createFolder,
    renameFolder,
    deleteFolder,
    uploadFile,
    deleteFile,
    renameFile,
    moveFile,
    downloadFile,
    shareFile,
    revokeShare,
    fetchData,
  };
};
