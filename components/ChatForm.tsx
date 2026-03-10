"use client";
import React, { useEffect, useState, useRef } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import Multiselect from "multiselect-react-dropdown";
import { serverSideAction } from "@/utils/server-action";
import { getCookie } from "cookies-next";
import { rocserverSideAction } from "@/utils/roc-backend";
import { IoArrowBack, IoArrowForward } from "react-icons/io5";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { useRouter } from "next/navigation";

interface Agent {
  id: string;
  name: string;
}

interface ChatFormValues {
  name: string;
  description: string;
  systemContext: string;
  status: "active" | "inactive" | "draft";
  visibility: "private" | "public" | "team";
  owner: string;
  type: "assistant" | "chatbot" | "agent";
  agents: string[];
  slug: string;
  managedBy: any[];
  guardrailsViolationFallback: string;
  guardrailsContext: string;
  is_public?: boolean;
  roles?: string[];
  welcomeMessage: string;
  welcomeDescription: string;
}

interface ChatFormProps {
  onSubmit?: (values: ChatFormValues) => void;
  availableAgents?: Agent[];
  initialValues?: Partial<ChatFormValues>;
  chatData?: any;
  isLoading?: boolean;
}

const ChatForm: React.FC<ChatFormProps> = ({
  onSubmit,
  availableAgents = [
    { id: "68380691d4b6902a0dc2c411", name: "Math Agent" },
    { id: "68380691d4b6902a0dc2c412", name: "Science Agent" },
    { id: "68380691d4b6902a0dc2c413", name: "Language Agent" },
    { id: "68380691d4b6902a0dc2c414", name: "Research Agent" },
  ],
  initialValues = {},
  chatData,
  isLoading = false,
}) => {
  const [isAgentDropdownOpen, setIsAgentDropdownOpen] =
    useState<boolean>(false);
  const [rolesInput, setRolesInput] = useState<string>("");
  const router = useRouter();
  const agentDropdownRef = useRef(null);

  const ArrowSpinner = () => (
    <svg
      className="h-4 w-4 animate-spin text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        agentDropdownRef.current &&
        !agentDropdownRef.current.contains(event.target)
      ) {
        setIsAgentDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    description: Yup.string().required("Description is required"),
    slug: Yup.string()
      .required("Slug is required")
      .matches(
        /^[a-z0-9-]+$/,
        "Slug must contain only lowercase letters, numbers, and hyphens",
      ),
    systemContext: Yup.string().required("System context is required"),
    status: Yup.string()
      .oneOf(["active", "inactive", "draft"])
      .required("Status is required"),
    visibility: Yup.string()
      .oneOf(["private", "public", "team"])
      .required("Visibility is required"),
    owner: Yup.string().required("Owner is required"),
    type: Yup.string()
      .oneOf(["assistant", "chatbot", "agent"])
      .required("Type is required"),
    agents: Yup.array().of(Yup.string()),
    // guardrailsContext: Yup.string().required("Guardrails context is required"),
    // guardrailsViolationFallback: Yup.string().required(
    //   "Violation fallback message is required"
    // ),
    is_public: Yup.boolean(),
    roles: Yup.array().of(Yup.string()),
    welcomeMessage: Yup.string().required("Welcome message is required"),
    welcomeDescription: Yup.string().required("Welcome description is required"),
  });
  useEffect(() => {
    if (chatData?.managedBy?.length > 0) {
      const fetchUsers = async () => {
        try {
          const response = await rocserverSideAction(
            `query ListUsers($where: whereUserInput) {
              listUsers(where: $where) {
                docs {
                  id
                  email
                  firstName
                  lastName
                  role
                  roleAttribute {
                    id
                    appId {
                      id
                      slug
                    }
                    roleAttributeConfigId {
                      slug
                    }
                    value {
                      value
                    }
                  }
                }
              }
            }`,
            {
              where: {
                id: {
                  in: chatData?.managedBy?.map((item) => item?.$oid) || [],
                },
              },
            },
          );

          console.log("✅ managed user response", response);

          const managedUser =
            response?.listUsers?.docs?.map((user: any) => ({
              name: `${user.firstName} ${user.lastName}`,
              id: user.id,
              email: user.email,
            })) || [];

          formik.setFieldValue("managedBy", managedUser);
        } catch (err) {
          console.error("❌ Failed to fetch managed users:", err);
        }
      };

      fetchUsers();
    }
  }, [chatData]);

  useEffect(() => {
    if (chatData?.roles) {
      setRolesInput(chatData.roles.join(", "));
    }
  }, [chatData]);
  const formik = useFormik<ChatFormValues>({
    initialValues: {
      name: chatData?.name || "",
      slug: chatData?.slug || "",
      description: chatData?.description || "",
      systemContext: chatData?.systemContext || "",
      status: chatData?.status || "",
      visibility: chatData?.visibility || "",
      owner: chatData?.owner || "",
      type: chatData?.type || "",
      is_public: chatData?.is_public || false,
      roles: chatData?.roles || [],
      agents: chatData?.agents.map((item) => item?.$oid) || [],
      managedBy: chatData?.managedBy || [],
      guardrailsContext: chatData?.guardrailsContext || "",
      guardrailsViolationFallback:
        chatData?.guardrailsViolationFallback || "",
      welcomeMessage: chatData?.welcomeMessage || "",
      welcomeDescription: chatData?.welcomeDescription || "",
      ...initialValues,
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values: ChatFormValues) => {
      const managedByIds = await Promise.all(
        values?.managedBy?.map(async (user) => user.id) || [],
      );

      const submitValues = {
        ...values,
        createdBy: getCookie("userId") ?? "123",
        managedBy: managedByIds,
      };
      if (onSubmit) {
        onSubmit(submitValues);
        setTimeout(() => { router.push("/chatbots"); }, 1000);
      } else {
        console.log("Form submitted:", submitValues);
        router.push("/chatbots");
      }
    },
  });

  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    formik.setFieldValue("name", name);

    if (!formik.touched.slug) {
      formik.setFieldValue("slug", generateSlug(name));
    }
  };
  const handleAgentToggle = (agentId: string): void => {
    const updatedAgents = formik.values.agents.includes(agentId)
      ? formik.values.agents.filter((id: string) => id !== agentId)
      : [...formik.values.agents, agentId];

    formik.setFieldValue("agents", updatedAgents);
  };

  const getSelectedAgentNames = (): string => {
    return availableAgents
      .filter((agent: Agent) => formik.values.agents.includes(agent.id))
      .map((agent: Agent) => agent.name)
      .join(", ");
  };

  const handleDropdownToggle = (): void => {
    setIsAgentDropdownOpen(!isAgentDropdownOpen);
  };

  const handleResetForm = (): void => {
    formik.resetForm();
    setIsAgentDropdownOpen(false);
  };
  const options = [
    { name: "Option 1️⃣", id: 1 },
    { name: "Option 2️⃣", id: 2 },
  ];

  const [userOptions, setUserOptions] = useState([]);
  const fetchUsers = async (query: string) => {
    const response = await rocserverSideAction(
      `query ListUsers($where: whereUserInput) {
  listUsers(where: $where) {
    docs {
       id
    email
    firstName
    lastName
    role
    roleAttribute {
      id
      appId {
        id
        slug
      }
      roleAttributeConfigId {
        slug
      }
      value {
        value
      }
    }
    }
  }
}`,
      {
        where: {
          OR: [
            {
              firstName: {
                contains: query,
              },
            },
            {
              lastName: {
                contains: query,
              },
            },
            {
              email: {
                contains: query,
              },
            },
          ],
        },
      },
    );
    console.log(response, "list user response");
    return response?.listUsers?.docs
      ?.filter((user: any) =>
        user?.roleAttribute?.some(
          (attr: any) =>
            attr?.roleAttributeConfigId?.slug === "VGEN_AI_ADMIN" &&
            attr?.value?.value === "APPROVED",
        ),
      )
      ?.map((user: any) => ({
        name: `${user.firstName} ${user.lastName}`,
        id: user.id,
        email: user.email,
      }));
    // Replace this with your actual API call
    // const response = await fetch(`/api/users?search=${query}`);
    // const data = await response.json();
    // return data.users; // assume each user is { name: string, id: string }
  };

  const isDark =
    typeof window !== "undefined" &&
    document.documentElement.classList.contains("dark");
  return (
    <div className="px-4 py-3 dark:bg-[#0B0B14]">
      {/* Header */}
      <div className="flex flex-col items-start">
        {/* <div className="flex items-center justify-center gap-3 pb-6">
          
          <button
            onClick={() => router.push("/chatbots")}
            className="hover:text-primary flex items-center text-black transition-colors dark:text-white cursor-pointer"
          >
            <div className="flex items-center gap-1 text-[14px]">
              <IoArrowBack size={22} color="#AB85FF" />
              <p className="text-[#AB85FF]">Create New Agent</p>
            </div>
          </button>

         
        </div> */}

        {/* 💬 Subtitle */}
        {/* <p className="mt-2 text-primary-dark/70 dark:text-[#A1A1AA]">
    Configure your new AI assistant with the required settings and agents
  </p> */}
      </div>

      {/* Form Container */}
      <div className="rounded-2xl border border-[#F2ECFF] dark:border-[#2A2A3A]  bg-[#FFFFFF] shadow-[0px_10px_20px_-4px_#7E43FF0F] dark:bg-[#212121]">
        <div className="flex items-center justify-between border-b border-[#F2ECFF] px-4 py-5 dark:border-[#2A2A3A]">
          {/* Left: Arrow + Title */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/chatbots")}
              className="
        flex h-7 w-7 items-center justify-center
        rounded-full
        border border-[#F2ECFF]
        text-[#AB85FF]
        transition
        hover:bg-gray-100
        hover:translate-x-0.5
        dark:border-[#313131]
        dark:text-[#A1A1AA]
        dark:hover:bg-[#2A1D4A]
      "
              title="Go to Agents"
            >
              <FiArrowLeft className="h-4 w-4" />
            </button>

            <h1 className="text-[18px] font-bold text-[#AB85FF] dark:text-[#AFAFAF]">
              {chatData ? "Update" : "Create"} Chat Assistant
            </h1>
          </div>

          {/* Right: Reset */}
          <button
            type="button"
            onClick={handleResetForm}
            className="text-[12px] text-[#AB85FF] underline underline-offset-4 hover:opacity-80 dark:text-[#AFAFAF] cursor-pointer"
          >
            Reset Form
          </button>
        </div>
        <form onSubmit={formik.handleSubmit} className="px-4 pt-4 pb-8 sm:px-8">
          <div className="flex flex-col gap-8 lg:flex-row">
            <div className="flex-1">
              {/* Basic Information Section */}
              <div className="">
                <h2 className="dark:border-[#313131] mb-6 border-b border-[#bab9ff]/30 pb-3 text-[14px] font-normal text-[#AB85FF] dark:text-[#EDEDED]">
                  {" "}
                  Basic Information
                </h2>
                <div className="flex flex-col gap-4">
                  {/* Name Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="name"
                      className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                    >
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      onChange={handleNameChange}
                      name="name"
                      onBlur={formik.handleBlur}
                      value={formik.values.name}
                      className="focus:ring-opacity-20 text-primary-dark focus:border-primary-medium dark:focus:border-primary-medium block w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-[12px] placeholder-[#A894D1] transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-[#373838] dark:text-white dark:placeholder-white"
                      placeholder="e.g., Math Tutor Assistant"
                    />
                    {formik.touched.name && formik.errors.name && (
                      <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                        {formik.errors.name}
                      </p>
                    )}
                  </div>

                  {/* slug field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="slug"
                      className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                    >
                      Slug <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="slug"
                      name="slug"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      disabled
                      value={formik.values.slug}
                      className="focus:ring-opacity-20 text-primary-dark focus:border-primary-medium dark:focus:border-primary-medium block w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-[12px] placeholder-[#A894D1] transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-[#373838] dark:text-white dark:placeholder-white"
                      placeholder="e.g., Math Tutor Assistant"
                    />
                    {formik.touched.slug && formik.errors.slug && (
                      <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                        {formik.errors.slug}
                      </p>
                    )}
                  </div>

                  {/* Type Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="type"
                      className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                    >
                      Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="type"
                      name="type"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.type}
                      className="focus:ring-opacity-20 focus:border-primary-medium dark:focus:border-none block w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-[12px] text-[#A894D1] transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:focus:ring-0 dark:border-[#313131] dark:bg-[#373838] dark:text-white dark:placeholder-white"
                    >
                      <option value="" disabled hidden>
                        Select type
                      </option>
                      <option value="assistant">Assistant</option>
                      <option value="chatbot">Chatbot</option>
                      <option value="agent">Agent</option>
                    </select>
                    {formik.touched.type && formik.errors.type && (
                      <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                        {formik.errors.type}
                      </p>
                    )}
                  </div>

                  {/* Description Field */}
                  <div className="space-y-2 lg:col-span-2">
                    <label
                      htmlFor="description"
                      className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                    >
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      rows={3}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.description}
                      className="focus:ring-opacity-20 text-primary-dark focus:border-primary-medium dark:focus:border-primary-medium block w-full resize-none rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-[12px] placeholder-[#A894D1] transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-[#373838] dark:text-white dark:placeholder-white"
                      placeholder="Provide a brief description of what this assistant does..."
                    />
                    {formik.touched.description &&
                      formik.errors.description && (
                        <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                          {formik.errors.description}
                        </p>
                      )}
                  </div>

                  <div className="mb-4 space-y-1">
                    <label className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]">
                      Guardrails Context
                    </label>

                    <textarea
                      name="guardrailsContext"
                      rows={14}
                      value={formik.values.guardrailsContext}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="w-full rounded-md border border-[#E0E3EA] px-4 py-3 text-[12px] focus:ring-2 focus:ring-[#bab9ff]/50 dark:bg-[#373838] dark:text-white dark:placeholder-white dark:border-[#313131]"
                      placeholder="Define safety rules, boundaries, and restrictions for this assistant..."
                    />

                    {formik.touched.guardrailsContext &&
                      formik.errors.guardrailsContext && (
                        <p className="text-[12px] text-red-600">
                          {formik.errors.guardrailsContext}
                        </p>
                      )}
                  </div>


                  <div className="mb-4 space-y-1">
                    <label className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]">
                      Guardrails Violation Fallback
                    </label>

                    <textarea
                      name="guardrailsViolationFallback"
                      rows={9}
                      value={formik.values.guardrailsViolationFallback}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="w-full rounded-md border border-[#E0E3EA] px-4 py-3 text-[12px] focus:ring-2 focus:ring-[#bab9ff]/50 dark:bg-[#373838] dark:text-white dark:placeholder-white dark:border-[#313131]"
                      placeholder="Message shown when a request violates guardrails..."
                    />

                    {formik.touched.guardrailsViolationFallback &&
                      formik.errors.guardrailsViolationFallback && (
                        <p className="text-[12px] text-red-600">
                          {formik.errors.guardrailsViolationFallback}
                        </p>
                      )}
                  </div>

                </div>
              </div>
            </div>
            <div className="flex-1">
              {/* Configuration Section */}
              <div className="mb-4">
                <h2 className="dark:border-[#313131] mb-3 border-b border-[#E0E3EA] pb-3 text-[14px] font-normal text-[#AB85FF] dark:text-[#EDEDED]">
                  {" "}
                  Configuration
                </h2>
                <div className="">
                  {/* System Context Field */}
                  <div className="mb-4 space-y-1">
                    <label
                      htmlFor="systemContext"
                      className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                    >
                      System Context <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="systemContext"
                      name="systemContext"
                      rows={30}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.systemContext}
                      className="focus:ring-opacity-20 text-primary-dark focus:border-primary-medium dark:focus:border-primary-medium relative w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-left text-[12px] placeholder-[#A894D1] transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:placeholder-white dark:bg-[#373838] dark:text-white"
                      placeholder="Define the system context and instructions for the assistant..."
                    />
                    {formik.touched.systemContext &&
                      formik.errors.systemContext && (
                        <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                          {formik.errors.systemContext}
                        </p>
                      )}
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Status Field */}
                    <div className="space-y-2">
                      <label
                        htmlFor="status"
                        className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                      >
                        Status <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="status"
                        name="status"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.status}
                        className="focus:ring-opacity-20 focus:border-primary-medium dark:focus:border-primary-medium block w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-[12px] text-[#A894D1] transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-[#373838] dark:text-white"
                      >
                        <option value="" disabled hidden>
                          Select status
                        </option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="draft">Draft</option>
                      </select>
                      {formik.touched.status && formik.errors.status && (
                        <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                          {formik.errors.status}
                        </p>
                      )}
                    </div>

                    {/* Visibility Field */}
                    <div className="space-y-2">
                      <label
                        htmlFor="visibility"
                        className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                      >
                        Visibility <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="visibility"
                        name="visibility"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.visibility}
                        className="focus:ring-opacity-20 focus:border-primary-medium dark:focus:border-primary-medium block w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-[12px] text-[#A894D1] transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-[#373838] dark:text-white"
                      >
                        <option value="" disabled hidden>
                          Select visibility
                        </option>
                        <option value="private">Private</option>
                        <option value="public">Public</option>
                        <option value="team">Team</option>
                      </select>
                      {formik.touched.visibility &&
                        formik.errors.visibility && (
                          <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                            {formik.errors.visibility}
                          </p>
                        )}
                    </div>

                    {/* Owner Field */}
                    <div className="space-y-2">
                      <label
                        htmlFor="owner"
                        className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                      >
                        Owner
                      </label>
                      <input
                        type="text"
                        id="owner"
                        name="owner"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.owner}
                        className="focus:ring-opacity-20 text-primary-dark focus:border-primary-medium dark:focus:border-primary-medium block w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-[12px] placeholder-[#A894D1] transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-[#373838] dark:text-white dark:placeholder-white"
                        placeholder="Owner or team name"
                      />
                      {formik.touched.owner && formik.errors.owner && (
                        <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                          {formik.errors.owner}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Agent Selection Section */}
              <div className="mb-4">
                <h2 className="dark:border-[#313131] mb-4 border-b border-[#E0E3EA] pb-1 text-[14px] font-normal text-[#AB85FF] dark:text-[#EDEDED]">
                  {" "}
                  Agent Selection
                </h2>
                <div className="space-y-3">
                  <label className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]">
                    Available Agents
                  </label>
                  <div className="relative" ref={agentDropdownRef}>
                    <button
                      type="button"
                      onClick={handleDropdownToggle}
                      className="focus:ring-opacity-20 focus:border-primary-medium dark:focus:border-none relative w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-left text-[12px] text-black transition-colors duration-200 focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-[#373838] dark:text-white dark:placeholder-white"
                    >
                      <span
                        className={
                          formik.values.agents.length === 0
                            ? "text-[#A894D1] dark:text-white"
                            : ""
                        }
                      >
                        {formik.values.agents.length === 0
                          ? "Select agents for this assistant..."
                          : `${formik.values.agents.length} agent(s) selected: ${getSelectedAgentNames()}`}
                      </span>
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
                        <svg
                          className={`h-5 w-5 text-[#A894D1] transition-transform duration-200 ${isAgentDropdownOpen ? "rotate-180" : ""
                            }`}
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </span>
                    </button>

                    {isAgentDropdownOpen && (
                      <div className="shadow-primary-medium/10 absolute z-10 mt-2 w-full rounded-lg border border-[#bab9ff]/30 bg-white shadow-lg dark:border-[#313131] dark:bg-[#373838] dark:shadow-black">

                        {/* Agent list */}
                        <div className="max-h-52 overflow-y-auto p-2">
                          {availableAgents.map((agent: Agent) => (
                            <label
                              key={agent.id}
                              className="flex cursor-pointer items-center rounded-md px-3 py-2 transition-colors duration-150 hover:bg-[#bab9ff]/10 dark:hover:bg-gray-600"
                            >
                              <input
                                type="checkbox"
                                checked={formik.values.agents.includes(agent.id)}
                                onChange={() => handleAgentToggle(agent.id)}
                                className="h-4 w-4 rounded border-[#bab9ff]/30 text-[#A894D1] focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-gray-600"
                              />
                              <span className="ml-3 text-[12px] font-medium text-[#A894D1] dark:text-white">
                                {agent.name}
                              </span>
                            </label>
                          ))}
                        </div>

                        {/* Done footer */}
                        <div className="flex justify-end border-t border-[#bab9ff]/20 px-3 py-2 dark:border-[#313131]">
                          <button
                            type="button"
                            onClick={() => setIsAgentDropdownOpen(false)}
                            className="rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-black dark:to-black px-3 py-1.5 text-[12px] font-medium text-white transition cursor-pointer"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                  {formik.touched.agents && formik.errors.agents && (
                    <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                      {formik.errors.agents}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-3 lg:col-span-2">
                <label
                  htmlFor="roles"
                  className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                >
                  Admins
                </label>
                <Multiselect
                  options={userOptions}
                  selectedValues={formik.values.managedBy}
                  onSelect={(selectedList) =>
                    formik.setFieldValue("managedBy", selectedList)
                  }
                  onRemove={(selectedList) =>
                    formik.setFieldValue("managedBy", selectedList)
                  }
                  displayValue="name"
                  onSearch={async (query) => {
                    if (query.length >= 2) {
                      const results = await fetchUsers(query);
                      setUserOptions(results);
                    }
                  }}
                  placeholder="Search and select users..."
                  emptyRecordMsg="Type to search users"
                  style={{
                    searchBox: {
                      backgroundColor: isDark ? "#373838" : "#ffffff",
                      color: isDark ? "#ffffff" : "#A894D1",
                      border: isDark
                        ? "1px solid #313131"
                        : "1px solid rgba(186,185,255,0.3)",
                      borderRadius: "0.375rem",
                      padding: "12px 16px",
                      fontSize: "12px",
                    },
                    placeholder: {
                      color: isDark ? "#A1A1AA" : "#A894D1",
                      opacity: 1,
                    },
                    optionContainer: {
                      backgroundColor: isDark ? "#373838" : "#ffffff",
                      border: isDark ? "1px solid #313131" : "1px solid #E5E7EB",
                    },
                    option: {
                      backgroundColor: isDark ? "#373838" : "#ffffff",
                      color: isDark ? "#ffffff" : "#111827",
                    },
                  }}
                />
              </div>
              <div className=" flex flex-row gap-4 my-4">
                <div className="relative flex items-center justify-center">
                  <input
                    type="checkbox"
                    id="is_public"
                    name="is_public"
                    checked={formik.values.is_public}
                    onChange={(e) =>
                      formik.setFieldValue("is_public", e.target.checked)
                    }
                    className="absolute z-20 h-5 w-5 cursor-pointer opacity-0"
                  />


                  <div className="h-5 w-5 bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] p-[1.5px]">

                    <div className="flex h-full w-full items-center justify-center bg-white dark:bg-gray-800 dark:border-[#313131]">

                      <svg
                        className={`pointer-events-none h-3.5 w-3.5 transition-opacity duration-200 ${formik.values.is_public
                          ? "opacity-100"
                          : "opacity-0"
                          }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >

                        <defs>
                          <linearGradient
                            id="tick-gradient"
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="0%"
                          >
                            <stop offset="0%" stopColor="#8B5CF6" />
                            <stop offset="50%" stopColor="#A855F7" />
                            <stop offset="100%" stopColor="#D946EF" />
                          </linearGradient>
                        </defs>

                        <path
                          d="M20 6L9 17L4 12"
                          stroke="url(#tick-gradient)"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <label
                  htmlFor="is_public"
                  className="block cursor-pointer text-sm font-normal text-[#201140] select-none dark:text-[#A1A1AA]"
                >
                  Is Public
                </label>
              </div>

              {/* Roles Field */}
              <div className="space-y-2 lg:col-span-2">
                <label
                  htmlFor="roles"
                  className="block text-[12px] font-normal text-[#201140] dark:text-[#A1A1AA]"
                >
                  Roles (comma separated)
                </label>
                <input
                  type="text"
                  id="roles"
                  name="roles"
                  value={rolesInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRolesInput(val);
                    formik.setFieldValue(
                      "roles",
                      val.split(",").map((r) => r.trim()).filter(Boolean)
                    );
                  }}
                  placeholder="e.g., admin, editor, viewer"
                  className="focus:ring-opacity-20 focus:border-primary-medium dark:focus:border-primary-medium block w-full rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-[12px] font-normal text-[#A894D1] transition-colors duration-200 placeholder:text-[#A894D1] focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-[#313131] dark:bg-[#373838] dark:text-white dark:placeholder-white"
                />
              </div>

              <div className="space-y-2 mt-4 mb-4">
                <label className="block text-[12px] font-normal text-[#201140]">
                  Welcome Title <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="welcomeMessage"
                  value={formik.values.welcomeMessage}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="e.g., Welcome to Math Assistant 👋"
                  className="w-full rounded-md border border-[#E0E3EA] px-4 py-3 text-[12px] focus:ring-2 focus:ring-[#bab9ff]/50"
                />

                {formik.touched.welcomeMessage && formik.errors.welcomeMessage && (
                  <p className="text-[12px] text-red-600">
                    {formik.errors.welcomeMessage}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-[12px] font-normal text-[#201140]">
                  Welcome Description <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="welcomeDescription"
                  rows={3}
                  value={formik.values.welcomeDescription}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Short intro message shown when chat starts..."
                  className="w-full resize-none rounded-md border border-[#E0E3EA] px-4 py-3 text-[12px] focus:ring-2 focus:ring-[#bab9ff]/50"
                />

                {formik.touched.welcomeDescription &&
                  formik.errors.welcomeDescription && (
                    <p className="text-[12px] text-red-600">
                      {formik.errors.welcomeDescription}
                    </p>
                  )}
              </div>


            </div>
          </div>
          {/* Form Actions */}
          <div className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={!formik.isValid || isLoading}
              className="flex w-full sm:w-auto items-center cursor-pointer justify-center gap-2 rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-[#373838] dark:to-[#373838] dark:shadow-black dark:hover:shadow-none px-4 py-3 text-[14px] font-medium text-white shadow-[0px_3.34px_5px_-3.34px_#7E43FF66,_0px_8.34px_12.51px_-2.5px_#7E43FF66] transition-all duration-300 hover:scale-105 hover:opacity-90 hover:shadow-lg hover:shadow-[#A855F7]/30 focus:ring-2 focus:ring-[#bab9ff]/50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              {chatData ? "Update Chat Assistant" : "Create Chat Assistant"}
              {isLoading ? <ArrowSpinner /> : <IoArrowForward />}
            </button>

          </div>
        </form>
      </div>

    </div>
  );
};

export default ChatForm;
