import { useEffect, useState } from "react";
import { getActorProfile, type ActorRole } from "../../api/common/Allprofile";
import ProfileView from "./ProfileView";
import ProfileEdit from "./ProfileEdit";
import type { ActorProfile } from "../../type/BaseProfile";

const ProfileContainer = ({ role }: { role: ActorRole }) => {
  const [profile, setProfile] = useState<ActorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const fetchProfile = () => {
    setLoading(true);
    getActorProfile(role)
      .then(setProfile)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProfile();
  }, [role]);

  const handleSaveSuccess = (updatedProfile: ActorProfile) => {
    setProfile(updatedProfile);
    setIsEditing(false);
    fetchProfile(); // Refresh from backend to ensure all fields (like image URL) are correct
  };

  if (loading && !profile) {
    return (
      <div className="flex justify-center items-center h-[75vh] text-yellow-600 animate-pulse">
        🐝 Loading your profile…
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex justify-center items-center h-[75vh] text-red-600">
        🚫 Failed to load profile.
      </div>
    );
  }

  if (isEditing && role === "Client") {
    return (
      <ProfileEdit
        profile={profile}
        onBack={() => setIsEditing(false)}
        onSaveSuccess={handleSaveSuccess}
      />
    );
  }

  return (
    <ProfileView
      profile={profile}
      role={role}
      onEditClick={() => setIsEditing(true)}
    />
  );
};

export default ProfileContainer;
