"use client";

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
import {
  createUser,
  loadRoleLabels,
  updateUser,
} from "@/services/user.service";
import { LabelValue } from "@/types/common";
import { User } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  createUserSchema,
  userFormSchema,
  UserFormValues,
} from "./schema/user-form.schema";
import { CommonSelect } from "./fields/common-select";

type UserFormProps = React.ComponentProps<"div"> & {
  user?: User | null;
  mode?: "add" | "edit";
};

export type UserFormPProps = UserFormValues & {
  password?: string;
};

export function UserForm({ className, user, mode, ...props }: UserFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UserFormPProps>({
    resolver: zodResolver(mode === "edit" ? userFormSchema : createUserSchema),
    defaultValues: user || {},
  });
  const [roles, setRoles] = useState<LabelValue[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function loadRoles() {
      const res = await loadRoleLabels();
      setRoles(res);
    }
    loadRoles();
  }, [setError]);

  async function onSubmit(values: UserFormValues) {
    let success = false;
    if (values.mobileNumber?.trim() === "") {
      delete values.mobileNumber;
    }
    if (mode === "edit" && user?.userId) {
      success = await updateUser(user?.userId, values);
    } else {
      success = await createUser(values);
    }
    if (success) {
      router.push("/users");
    }
  }

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            {mode === "add" ? "Add" : "Edit"} User
          </CardTitle>
          <CardDescription>
            Fill in the details below to {mode === "add" ? "add" : "edit"} a
            user
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate autoComplete="off">
            <FieldGroup>
              <Field className="grid grid-cols-2 gap-4">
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
                  <FieldLabel htmlFor="username">
                    Username<span className="text-red-500">*</span>
                  </FieldLabel>
                  <Input
                    {...register("username")}
                    placeholder="johndoe"
                    disabled={mode === "edit"}
                    autoComplete="username"
                    data-lpignore="true"
                    id="username"
                    name="username"
                  />
                  {errors.username && (
                    <p className="text-sm text-red-600">
                      {errors.username.message}
                    </p>
                  )}
                </Field>
                {mode === "add" ? (
                  <Field>
                    <FieldLabel htmlFor="password">
                      Password<span className="text-red-500">*</span>
                    </FieldLabel>
                    <Input
                      type="password"
                      {...register("password")}
                      id="password"
                      name="password"
                      autoComplete="new-password"
                      data-lpignore="true"
                    />
                    {errors?.password && (
                      <p className="text-sm text-red-600">
                        {errors?.password.message}
                      </p>
                    )}
                  </Field>
                ) : (
                  <></>
                )}

                <Field>
                  <FieldLabel htmlFor="roleId">
                    Role<span className="text-red-500">*</span>
                  </FieldLabel>

                  <Controller
                    name="roleId"
                    control={control}
                    render={({ field }) => (
                      <CommonSelect
                        placeholder="Select role"
                        options={roles}
                        value={field.value ?? ""}
                        onChange={field.onChange}
                      />
                    )}
                  />

                  {errors?.roleId && (
                    <p className="text-sm text-red-600">
                      {errors?.roleId.message}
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
                <div className="pt-2 flex justify-end">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting
                      ? mode === "add"
                        ? "Saving..."
                        : "Updating..."
                      : mode === "add"
                      ? "Save"
                      : "Update"}
                  </Button>
                  <Button
                    className="ml-2"
                    type="button"
                    onClick={() => router.push("/users")}
                  >
                    Cancel
                  </Button>
                </div>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
