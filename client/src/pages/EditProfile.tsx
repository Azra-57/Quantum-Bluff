import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Camera, Save, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router";
import { QuantumBluffLogo, defaultAvatarUrl } from "../assets/logo";
import { getUserProfile, saveUserProfile } from "../utils/userProfile";
import { AvatarGallery } from "../components/AvatarGallery";
import { useUpdateProfileAvatarMutation } from "../services/api";

const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 placeholder-zinc-400 transition-colors focus:border-green-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700/50 dark:text-zinc-100 dark:placeholder-zinc-500";

export function EditProfile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentProfile = getUserProfile();

  const [formData, setFormData] = useState({
    username: currentProfile.username,
    email: currentProfile.email,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileImage, setProfileImage] = useState<string>(
    currentProfile.avatar || defaultAvatarUrl
  );
  const [_imageFile, setImageFile] = useState<File | null>(null);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [updateProfileAvatar] = useUpdateProfileAvatarMutation();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert(t("editProfile.fileTooBig"));
        return;
      }

      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarSelect = (avatar: string) => {
    setProfileImage(avatar);
    setImageFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      alert(t("editProfile.passwordMismatch"));
      setIsSaving(false);
      return;
    }

    if (formData.newPassword && formData.newPassword.length < 6) {
      alert(t("editProfile.passwordMinLength"));
      setIsSaving(false);
      return;
    }

    try {
      saveUserProfile({
        username: formData.username,
        email: formData.email,
        avatar: profileImage,
      });
      const token = localStorage.getItem("token");
      if (token) {
        await updateProfileAvatar({ avatarUrl: profileImage }).unwrap();
      }
      setSuccessMessage(t("editProfile.profileUpdated"));
      setTimeout(() => {
        navigate("/profile");
      }, 1500);
    } catch {
      setSuccessMessage("");
      alert(t("common.error"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="size-full app-shell-bg overflow-auto">
      <div className="w-full min-w-0 p-4 sm:p-6">
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => navigate("/profile")}
            className="app-text-muted flex items-center gap-2 transition hover:text-amber-700 dark:hover:text-amber-300"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>{t("editProfile.backToProfile")}</span>
          </button>

          <div className="flex items-center gap-3">
            <QuantumBluffLogo className="h-12 w-12 drop-shadow-2xl" />
            <span className="app-text text-2xl font-bold">{t("lobby.title")}</span>
          </div>
        </div>

        {successMessage && (
          <div className="mb-6 rounded-xl border border-green-500/50 bg-green-500/10 px-6 py-4 text-center font-semibold text-green-800 dark:text-green-300">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-2xl dark:border-slate-700 dark:bg-gradient-to-br dark:from-slate-800 dark:to-slate-900">
            <h1 className="app-text mb-6 text-3xl font-bold dark:text-white">
              {t("editProfile.editProfileTitle")}
            </h1>

            <div className="mb-8 border-b border-zinc-200 pb-8 dark:border-slate-700">
              <h2 className="app-text mb-4 text-xl font-semibold dark:text-white">
                {t("editProfile.profilePhotoSection")}
              </h2>

              <div className="mb-6 flex flex-col gap-6 md:flex-row md:items-center">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-yellow-400 bg-gradient-to-br from-green-600 to-green-800 shadow-2xl">
                  <img
                    src={profileImage}
                    alt={t("editProfile.profilePreviewAlt")}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white shadow-lg transition-all hover:bg-green-500"
                  >
                    <Camera className="h-5 w-5" />
                    {t("editProfile.choosePhoto")}
                  </button>
                  <p className="app-text-muted mt-2 text-sm">{t("editProfile.photoFormatsHint")}</p>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="app-text mb-3 text-lg font-semibold dark:text-white">
                  {t("editProfile.avatarGalleryLabel")}
                </h3>
                <p className="app-text-muted mb-4 text-sm">{t("editProfile.avatarPresetHint")}</p>
                <AvatarGallery selectedAvatar={profileImage} onSelect={handleAvatarSelect} />
              </div>
            </div>

            <div className="mb-8 border-b border-zinc-200 pb-8 dark:border-slate-700">
              <h2 className="app-text mb-4 text-xl font-semibold dark:text-white">
                {t("editProfile.basicInfoSection")}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="app-text-muted mb-2 block text-sm font-semibold">
                    {t("editProfile.usernameLabel")}
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    className={inputClass}
                    placeholder={t("editProfile.usernamePlaceholder")}
                  />
                </div>

                <div>
                  <label className="app-text-muted mb-2 block text-sm font-semibold">
                    {t("editProfile.emailLabel")}
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className={inputClass}
                    placeholder={t("editProfile.emailPlaceholder")}
                  />
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="app-text mb-4 text-xl font-semibold dark:text-white">
                {t("editProfile.securitySection")}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="app-text-muted mb-2 block text-sm font-semibold">
                    {t("editProfile.currentPasswordLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={formData.currentPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, currentPassword: e.target.value })
                      }
                      className={`${inputClass} pr-12`}
                      placeholder={t("editProfile.currentPasswordPlaceholder")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="app-text-muted absolute right-3 top-1/2 -translate-y-1/2 transition hover:text-amber-700 dark:hover:text-amber-300"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="app-text-muted mb-2 block text-sm font-semibold">
                    {t("editProfile.newPasswordLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={formData.newPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, newPassword: e.target.value })
                      }
                      className={`${inputClass} pr-12`}
                      placeholder={t("editProfile.newPasswordPlaceholder")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="app-text-muted absolute right-3 top-1/2 -translate-y-1/2 transition hover:text-amber-700 dark:hover:text-amber-300"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  <p className="app-text-muted mt-1 text-xs">
                    {t("editProfile.newPasswordOptionalHint")}
                  </p>
                </div>

                <div>
                  <label className="app-text-muted mb-2 block text-sm font-semibold">
                    {t("editProfile.confirmPasswordLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, confirmPassword: e.target.value })
                      }
                      className={`${inputClass} pr-12`}
                      placeholder={t("editProfile.confirmPasswordPlaceholder")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="app-text-muted absolute right-3 top-1/2 -translate-y-1/2 transition hover:text-amber-700 dark:hover:text-amber-300"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-4 border-t border-zinc-200 pt-6 dark:border-slate-700">
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="rounded-xl bg-zinc-200 px-8 py-3 font-semibold text-zinc-900 transition-all hover:bg-zinc-300 dark:bg-slate-700 dark:text-zinc-100 dark:hover:bg-slate-600"
              >
                {t("common.cancel")}
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-xl bg-green-600 px-8 py-3 font-semibold text-white shadow-lg transition-all hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save className="h-5 w-5" />
                {isSaving ? t("editProfile.saving") : t("editProfile.saveChanges")}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
