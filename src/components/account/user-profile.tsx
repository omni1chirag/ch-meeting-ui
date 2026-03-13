"use client";

import { useUser } from "@/components/context/user-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { fetchMasterOptions } from "@/services/master-data.service";
import { fetchProfile, updateProfile } from "@/services/user.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { SearchableSelect } from "../fields/searchableSelect";
import {
  UserProfileFormValues,
  userProfileSchema,
} from "../schema/user-profile.schema";
import { TimezoneSelector } from "../shared/TimezoneSelect";
import { ChangePasswordModal } from "./change-password-modal";
import { ButtonGroup } from "../ui/button-group";


type UserProfileFormProps = React.ComponentProps<"div"> & {
  profile: UserProfileFormValues;
};

export function UserProfileForm({
  className,
  profile,
  ...props
}: UserProfileFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UserProfileFormValues>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: profile || {},
  });

  const router = useRouter();
  const { setUser } = useUser();

  const [languages, setLanguages] = useState<MasterOption[]>([]);
  const [loadingLanguages, setLoadingLanguages] = useState(true);
  const [openChangePassword, setOpenChangePassword] = useState(false);
  const [genderOptions, setGenderOptions] = useState<MasterOption[]>([]);
  useEffect(() => {
    async function loadLanguages() {
      try {
        const data = await fetchMasterOptions("LANGUAGE");
        setLanguages(data);
        setGenderOptions([{ value: "M", label: "Male" }, { value: "F", label: "Female" }, { value: "O", label: "Other" }]);
      } catch (err) {
        console.error("Failed to load languages", err);
      } finally {
        setLoadingLanguages(false);
      }
    }

    loadLanguages();
  }, []);

  async function onSubmit(values: UserProfileFormValues) {
    const success = await updateProfile(values);
    if (success) {
      const updatedProfile = await fetchProfile();
      if (updatedProfile) {
        setUser({ ...updatedProfile });
        router.push("/dashboard");
      }
    }
  }

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Update Profile</CardTitle>
          <CardDescription>
            Update your profile information below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Field>
                  <FieldLabel htmlFor="firstName">
                    First Name<span className="text-red-500">*</span>
                  </FieldLabel>
                  <Input {...register("firstName")} placeholder="John" />
                  {errors.firstName && (
                    <p className="text-sm text-red-600">
                      {errors.firstName.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor="lastName">
                    Last Name<span className="text-red-500">*</span>
                  </FieldLabel>
                  <Input {...register("lastName")} placeholder="Doe" />
                  {errors.lastName && (
                    <p className="text-sm text-red-600">
                      {errors.lastName.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor="gender">
                    Gender<span className="text-red-500">*</span>
                  </FieldLabel>

                  <Controller
                    name="gender"
                    control={control}
                    render={({ field }) => (

                      <div className="flex gap-4">
                        <ButtonGroup>
                          {genderOptions.map((option) => (
                            <Button
                              key={option.value}
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => field.onChange(option.value)}
                              className={
                                field.value === option.value
                                  ? "bg-green-100 text-green-700 hover:bg-green-100"
                                  : ""
                              }
                            >
                              {option.label}
                            </Button>
                          ))}
                        </ButtonGroup>
                      </div>
                    )}
                  />
                  {errors?.gender && (
                    <p className="text-sm text-red-600">
                      {errors.gender.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">
                    Email<span className="text-red-500">*</span>
                  </FieldLabel>
                  <Input
                    type="email"
                    {...register("email")}
                    placeholder="john.doe@example.com"
                  />
                  {errors.email && (
                    <p className="text-sm text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor="mobileNumber">
                    Mobile Number (Optional)
                  </FieldLabel>
                  <Input
                    {...register("mobileNumber")}
                    placeholder="1234567890"
                    maxLength={10}
                  />
                  {errors.mobileNumber && (
                    <p className="text-sm text-red-600">
                      {errors.mobileNumber.message}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor="languageCode">
                    Language<span className="text-red-500">*</span>
                  </FieldLabel>

                  <Controller
                    name="preference.languageCode"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        value={field.value}
                        disabled={loadingLanguages}
                        placeholder={
                          loadingLanguages
                            ? "Loading languages..."
                            : "Select language"
                        }
                        searchPlaceholder="Search language..."
                        options={languages.map((lang) => ({
                          value: lang.value,
                          label: lang.label,
                          icon: lang.metadata?.icon ? (
                            <span className="text-lg">
                              {lang.metadata.icon}
                            </span>
                          ) : undefined,
                          search: [
                            lang.label,
                            lang.value,
                            lang.metadata?.nativeName, // 中文 / हिन्दी / Español
                          ]
                            .filter(Boolean)
                            .join(" ")
                            .toLowerCase(),
                        }))}
                        onChange={field.onChange}
                      />
                    )}
                  />

                  {errors?.preference?.languageCode && (
                    <p className="text-sm text-red-600">
                      {errors.preference.languageCode.message}
                    </p>
                  )}
                </Field>
              </Field>
              <Field className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                <Field>
                  <FieldLabel htmlFor="timezone">
                    Timezone<span className="text-red-500">*</span>
                  </FieldLabel>
                  <Controller
                    name="preference.timezone"
                    control={control}
                    render={({ field }) => (
                      <TimezoneSelector
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />

                  {errors?.preference?.timezone && (
                    <p className="text-sm text-red-600">
                      {errors?.preference?.timezone.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <FieldLabel>Transcription Enabled</FieldLabel>
                  <Controller
                    name="preference.transcriptionEnabled"
                    control={control}
                    render={({ field }) => (
                      <div className="flex gap-4">
                        <ButtonGroup>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => field.onChange(true)}
                            className={
                              field.value === true
                                ? "bg-green-100 text-green-700 hover:bg-green-100"
                                : ""
                            }
                          >
                            Yes
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => field.onChange(false)}
                            className={
                              field.value === false
                                ? "bg-red-100 text-red-700 hover:bg-red-100"
                                : ""
                            }
                          >
                            No
                          </Button>
                        </ButtonGroup>
                      </div>
                    )}
                  />
                </Field>
                <Field>
                  <FieldLabel>Translation Enabled</FieldLabel>

                  <Controller
                    name="preference.translationEnabled"
                    control={control}
                    render={({ field }) => (
                      <div className="flex gap-4">
                        <ButtonGroup>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => field.onChange(true)}
                            className={
                              field.value === true
                                ? "bg-green-100 text-green-700 hover:bg-green-100"
                                : ""
                            }
                          >
                            Yes
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => field.onChange(false)}
                            className={
                              field.value === false
                                ? "bg-red-100 text-red-700 hover:bg-red-100"
                                : ""
                            }
                          >
                            No
                          </Button>
                        </ButtonGroup>
                      </div>
                    )}
                  />
                </Field>
                <Field>
                  <FieldLabel>Recording Enabled</FieldLabel>

                  <Controller
                    name="preference.recordingEnabled"
                    control={control}
                    render={({ field }) => (
                      <div className="flex gap-4">
                        <ButtonGroup>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => field.onChange(true)}
                            className={
                              field.value === true
                                ? "bg-green-100 text-green-700 hover:bg-green-100"
                                : ""
                            }
                          >
                            Yes
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => field.onChange(false)}
                            className={
                              field.value === false
                                ? "bg-red-100 text-red-700 hover:bg-red-100"
                                : ""
                            }
                          >
                            No
                          </Button>
                        </ButtonGroup>
                      </div>
                    )}
                  />

                  {errors?.preference?.recordingEnabled && (
                    <p className="text-sm text-red-600">
                      {errors?.preference?.recordingEnabled.message}
                    </p>
                  )}
                </Field>
              </Field>
              {errors.root && (
                <p className="text-sm text-red-600 text-center">
                  {errors.root.message}
                </p>
              )}

              <Field>
                <div className="pt-2 flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpenChangePassword(true)}
                  >
                    Change Password
                  </Button>

                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Updating..." : "Update Profile"}
                  </Button>
                </div>
              </Field>

            </FieldGroup>
          </form>
          <ChangePasswordModal
            open={openChangePassword}
            onOpenChange={setOpenChangePassword}
          />
        </CardContent>
      </Card>
    </div>
  );
}
