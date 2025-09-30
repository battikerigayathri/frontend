"use client";
import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";

interface Chat {
  id: string;
  name: string;
}

interface SessionFormValues {
  chatId: string;
  user: {
    name: string;
    email: string;
  };
}

interface SessionFormProps {
  onSubmit?: (values: SessionFormValues) => void;
  chat?: Chat;
  initialValues?: Partial<SessionFormValues>;
}

const SessionForm: React.FC<SessionFormProps> = ({
  onSubmit,
  chat,
  initialValues = {},
}) => {
  const validationSchema = Yup.object({
    chatId: Yup.string().required("Chat ID is required"),
    user: Yup.object({
      name: Yup.string().required("User name is required"),
      email: Yup.string()
        .email("Invalid email format")
        .required("Email is required"),
    }).required("User information is required"),
  });

  const formik = useFormik<SessionFormValues>({
    initialValues: {
      chatId: chat?.id || "",
      user: {
        name: "",
        email: "",
      },
      ...initialValues,
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: (values: SessionFormValues) => {
      if (onSubmit) {
        onSubmit(values);
      } else {
        console.log("Form submitted:", values);
      }
    },
  });

  const handleResetForm = (): void => {
    formik.resetForm();
  };

  return (
    <div className="mx-auto max-w-5xl px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-primary-dark dark:text-white">
          Create Session
        </h1>
        <p className="text-primary-dark/70 dark:text-gray-300">
          Start a new chat session with user information
        </p>
      </div>

      {/* Form Container */}
      <div className="rounded-xl border border-[#bab9ff]/30 bg-white shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
        <form onSubmit={formik.handleSubmit} className="p-8">
          {/* Chat Information Section */}
          <div className="mb-8">
            <h2 className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-semibold text-primary-dark dark:border-primary-dark/30 dark:text-white">
              Chat Information
            </h2>
            <div className="space-y-2">
              <label
                htmlFor="chatId"
                className="block text-sm font-semibold text-primary-dark dark:text-gray-300"
              >
                Selected Chat <span className="text-red-500">*</span>
              </label>
              <div className="rounded-lg border border-[#bab9ff]/30 bg-[#bab9ff]/10 p-4 dark:border-primary-dark/30 dark:bg-primary-dark/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-medium/20 dark:bg-primary-dark">
                    <svg
                      className="h-5 w-5 text-primary-medium dark:text-[#bab9ff]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-primary-dark dark:text-white">
                      {chat?.name || "Loading..."}
                    </p>
                    <p className="font-mono text-xs text-primary-dark/70 dark:text-gray-300">
                      ID: {chat?.id || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
              <input
                type="hidden"
                id="chatId"
                name="chatId"
                value={formik.values.chatId}
              />
              {formik.touched.chatId && formik.errors.chatId && (
                <p className="flex items-center gap-1 text-sm text-red-600">
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {formik.errors.chatId}
                </p>
              )}
            </div>
          </div>

          {/* User Information Section */}
          <div className="mb-8">
            <h2 className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-semibold text-primary-dark dark:border-primary-dark/30 dark:text-white">
              User Information
            </h2>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* User Name Field */}
              <div className="space-y-2">
                <label
                  htmlFor="user.name"
                  className="block text-sm font-semibold text-primary-dark dark:text-gray-300"
                >
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="user.name"
                  name="user.name"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.user.name}
                  className="focus:ring-opacity-20 block w-full rounded-lg border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                  placeholder="e.g., User Name"
                />
                {formik.touched.user?.name && formik.errors.user?.name && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.user.name}
                  </p>
                )}
              </div>

              {/* User Email Field */}
              <div className="space-y-2">
                <label
                  htmlFor="user.email"
                  className="block text-sm font-semibold text-primary-dark dark:text-gray-300"
                >
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="user.email"
                  name="user.email"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.user.email}
                  className="focus:ring-opacity-20 block w-full rounded-lg border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                  placeholder="e.g., user@example.com"
                />
                {formik.touched.user?.email && formik.errors.user?.email && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.user.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Session Preview Section */}
          <div className="mb-8">
            <h2 className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-semibold text-primary-dark dark:border-primary-dark/30 dark:text-white">
              Session Preview
            </h2>
            <div className="rounded-lg bg-[#bab9ff]/10 p-4 dark:bg-gray-700">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-primary-dark/70 dark:text-gray-400">
                    Chat:
                  </span>
                  <span className="text-sm text-primary-dark dark:text-white">
                    {chat?.name || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-primary-dark/70 dark:text-gray-400">
                    User:
                  </span>
                  <span className="text-sm text-primary-dark dark:text-white">
                    {formik.values.user.name || "Not specified"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-primary-dark/70 dark:text-gray-400">
                    Email:
                  </span>
                  <span className="text-sm text-primary-dark dark:text-white">
                    {formik.values.user.email || "Not specified"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-primary-dark/70 dark:text-gray-400">
                    Session Time:
                  </span>
                  <span className="text-sm text-primary-dark dark:text-white">
                    {new Date().toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 border-t border-[#bab9ff]/30 pt-6 dark:border-primary-dark/30">
            <button
              type="button"
              onClick={handleResetForm}
              className="focus:ring-opacity-20 rounded-lg border border-[#bab9ff]/30 bg-white px-6 py-3 text-sm font-medium text-primary-dark transition-colors duration-200 hover:bg-[#bab9ff]/10 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Reset Form
            </button>
            <button
              type="submit"
              disabled={!formik.isValid}
              className="focus:ring-opacity-20 cursor-pointer rounded-lg bg-primary-medium px-8 py-3 text-sm font-medium text-white transition-all duration-200 hover:scale-105 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary-medium/25 focus:ring-2 focus:ring-[#bab9ff]/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {"Start Session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SessionForm;
