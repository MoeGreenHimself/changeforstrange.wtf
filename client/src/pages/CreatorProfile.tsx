import { useRoute } from "wouter";
import { CreatorProfileTemplate } from "@/components/CreatorProfileTemplate";
import { useAuth } from "@/_core/hooks/useAuth";

export default function CreatorProfilePage() {
  const [match, params] = useRoute("/creator/:creatorId");
  const { user } = useAuth();

  if (!match) {
    return <div>Profile not found</div>;
  }

  const creatorId = params?.creatorId ? parseInt(params.creatorId) : undefined;
  const isOwnProfile = user?.id === creatorId;

  return (
    <CreatorProfileTemplate 
      creatorId={creatorId}
      isOwnProfile={isOwnProfile}
    />
  );
}
