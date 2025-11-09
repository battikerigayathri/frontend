"use client";
import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import Multiselect from 'multiselect-react-dropdown';
import { serverSideAction } from "@/utils/server-action";
import { rocserverSideAction } from "@/utils/roc-backend";
import { IoArrowBack } from "react-icons/io5";
import { FiPlus } from "react-icons/fi";
interface Tool {
  id: string;
  name: string;
}

interface AgentFormValues {
  name: string;
  description: string;
  slug: string;
  systemInstructions: string[];
  version: string;
  skills: string[];
  is_public: boolean;
  roles: string[];
  managedBy: string[];
    admins: string[];

}

interface AgentFormProps {
  onSubmit?: (values: AgentFormValues) => void;
  availableTools?: Tool[];
  initialValues?: Partial<AgentFormValues>;
  isLoading?: boolean;
  isLoadingTools?: boolean;
  agentData?:any
}

const AgentForm: React.FC<AgentFormProps> = ({
  onSubmit,
  availableTools = [
    { id: "6838067fd4b6902a0dc2c40f", name: "Addition Calculator" },
    { id: "6838068cd4b6902a0dc2c410", name: "Subtraction Calculator" },
    { id: "6838069fd4b6902a0dc2c411", name: "Multiplication Calculator" },
    { id: "683806acd4b6902a0dc2c412", name: "Division Calculator" },
  ],
  initialValues = {},
  isLoading = false,
  isLoadingTools = false,
  agentData
}) => {
  const [instructionInput, setInstructionInput] = useState<string>("");
    const [adminOptions, setAdminOptions] = useState([]);

  const [isToolDropdownOpen, setIsToolDropdownOpen] = useState<boolean>(false);
  const router = useRouter();
const [rolesInput, setRolesInput] = useState<string>(
  (agentData?.roles && agentData.roles.join(", ")) || ""
);
useEffect(()=>{
  setRolesInput((agentData?.roles && agentData.roles.join(", ")) || "");
  console.log(agentData,"agentData in useeffect")
 if (agentData?.managedBy?.length > 0) {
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
                in: agentData?.managedBy?.map((item) => item?.$oid) || [],
              },
            },
          }
        );

        console.log("✅ managed user response", response);

        const managedUser = response?.listUsers?.docs?.map((user: any) => ({
          name: `${user.firstName} ${user.lastName}`,
          id: user.id,
        })) || [];

        formik.setFieldValue("managedBy", managedUser);
      } catch (err) {
        console.error("❌ Failed to fetch managed users:", err);
      }
    };

    fetchUsers();
  }
   if (agentData?.admins?.length > 0) {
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
                in: agentData?.admins?.map((item) => item?.id?.$oid) || [],
              },
            },
          }
        );

        console.log("✅ managed user response", response);

        const managedUser = response?.listUsers?.docs?.map((user: any) => ({
          name: `${user.firstName} ${user.lastName}`,
          id: user.id,
          email: user.email,
        })) || [];

        formik.setFieldValue("admins", managedUser);
      } catch (err) {
        console.error("❌ Failed to fetch managed users:", err);
      }
    };

    fetchUsers();
  }
}, [agentData]);
// console.log(agentData,"agentData")
  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    description: Yup.string().required("Description is required"),
    slug: Yup.string()
      .required("Slug is required")
      .matches(
        /^[a-z0-9-]+$/,
        "Slug must contain only lowercase letters, numbers, and hyphens",
      ),
    systemInstructions: Yup.array()
      .of(Yup.string())
      .min(1, "At least one system instruction is required"),
    version: Yup.string().required("Version is required"),
    skills: Yup.array().of(Yup.string()),
     is_public: Yup.boolean(),
    //  managedBy: Yup.array().of(Yup.string()).optional(),
  });
const options = [
  { name: 'Option 1️⃣', id: 1 },
  { name: 'Option 2️⃣', id: 2 },
];

  const formik = useFormik<AgentFormValues>({
    initialValues: {
      name: agentData?.name || "",
      description: agentData?.description || "",
      slug: agentData?.slug ||"",
      systemInstructions: agentData?.systemInstructions ||[],
      version: agentData?.version || "0.1.0",
      skills:agentData?.skills?.map((item)=>item?.$oid) ||[],
      is_public: agentData?.is_public || false,
  roles: agentData?.roles || [],

      ...initialValues,
    },
    validationSchema,
    enableReinitialize: true,
onSubmit: async (values: AgentFormValues) => {
  try {
    const rolesArray = rolesInput
      ?.split(",")
      .map((role) => role.trim())
      .filter((role) => role.length > 0) || [];

    const managedByIds = await Promise.all(
      values?.managedBy?.map(async (user) => user.id) || []
    );
 const adminByIds = await Promise.all(
      values?.admins?.map( (user:any) => {
        console.log(user,"admin user")
        return{
          id: user.id,
          email: user.email,
          name: user.name
        }
      }) || []
    );

    const submitValues = {
      ...values,
      roles: rolesArray,
createdBy: getCookie("userId") ?? "system",
      managedBy: managedByIds,
      admins: adminByIds,
    };

    if (onSubmit) {
      await onSubmit(submitValues);
    } else {
      console.log("Form submitted:", submitValues);
    }
  } catch (error) {
    console.error("Form submission failed:", error);
  }
}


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

  const handleAddInstruction = () => {
    if (
      instructionInput.trim() &&
      !formik.values.systemInstructions.includes(instructionInput.trim())
    ) {
      formik.setFieldValue("systemInstructions", [
        ...formik.values.systemInstructions,
        instructionInput.trim(),
      ]);
      setInstructionInput("");
    }
  };

  const handleRemoveInstruction = (instructionToRemove: string) => {
    formik.setFieldValue(
      "systemInstructions",
      formik.values.systemInstructions.filter(
        (instruction) => instruction !== instructionToRemove,
      ),
    );
  };

  const handleToolToggle = (toolId: string): void => {
    const updatedTools = formik.values.skills.includes(toolId)
      ? formik.values.skills.filter((id: string) => id !== toolId)
      : [...formik.values.skills, toolId];

    formik.setFieldValue("skills", updatedTools);
  };

  const getSelectedToolNames = (): string => {
    return availableTools
      .filter((tool: Tool) => formik.values.skills.includes(tool.id))
      .map((tool: Tool) => tool.name)
      .join(", ");
  };

  const handleResetForm = (): void => {
    formik.resetForm();
    setInstructionInput("");
    setIsToolDropdownOpen(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  };
  const [userOptions, setUserOptions] = useState([]);
  const fetchUsers = async (query: string) => {
    const response = await rocserverSideAction(`query ListUsers($where: whereUserInput) {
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
}`, {
      "where": {
        "OR": [
          {
            "firstName": {
              "contains": query
            }
          },
          {
            "lastName": {
              "contains": query
            }
          },
          {
            "email": {
              "contains": query
            }
          }
        ]
      }
    })
    console.log(response, "list user response")
    return response?.listUsers?.docs
      ?.filter((user: any) =>
        user?.roleAttribute?.some(
          (attr: any) =>
            attr?.roleAttributeConfigId?.slug === "VGEN_AI_ADMIN" &&
            attr?.value?.value === "APPROVED"
        )
      )
      ?.map((user: any) => ({
        name: `${user.firstName} ${user.lastName}`,
        id: user.id,
      }));
    // Replace this with your actual API call
    // const response = await fetch(`/api/users?search=${query}`);
    // const data = await response.json();
    // return data.users; // assume each user is { name: string, id: string }
  };
// console.log(formik.values.managedBy,"managedBy")
  return (
    <div className="mx-auto max-w-5xl px-6">
      {/* Header */}
<div className="mb-8 flex items-center justify-start gap-3">
  {/* Back Arrow */}
  <button
    onClick={() => window.history.back()}
    className="flex items-center text-black dark:text-white hover:text-primary transition-colors"
  >
    <IoArrowBack size={26} />
  </button>

  {/* Title */}
  <h1 className="text-3xl font-normal text-black dark:text-white">
    {agentData ? "Update" : "Create New"} Agent
  </h1>
          {/* <p className="text-primary-dark/70 dark:text-gray-300">
          Configure a new AI agent with tools and system instructions
        </p> */}
</div>


      {/* Form Container */}
      <div className="">
        <form onSubmit={formik.handleSubmit} className="p-8">
          {/* Basic Information Section */}
          <div className="mb-8">
<h2
  className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-normal 
             bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] bg-clip-text text-transparent 
             dark:border-primary-dark/30"
>
  Basic Information
</h2>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Name Field */}
              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className="block text-sm font-normal text-black dark:text-gray-300"
                >
                  Agent Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  onChange={handleNameChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.name}
                  className="focus:ring-opacity-20 block w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                  placeholder="e.g., Math Agent"
                />
                {formik.touched.name && formik.errors.name && (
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
                    {formik.errors.name}
                  </p>
                )}
              </div>

              {/* Version Field */}
              <div className="space-y-2">
                <label
                  htmlFor="version"
                  className="block text-sm font-normal text-gray-700 dark:text-gray-300"
                >
                  Version <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="version"
                  name="version"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.version}
                  className="focus:ring-opacity-20 block w-full rounded-md border border-[#E0E3EA] bg-[#bab9ff]/10 px-4 py-3 text-sm text-primary-dark transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-600 dark:text-white dark:focus:border-primary-medium"
                  placeholder="e.g., 0.1.0"
                />
                {formik.touched.version && formik.errors.version && (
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
                    {formik.errors.version}
                  </p>
                )}
              </div>

              {/* Slug Field */}
              <div className="space-y-2 lg:col-span-2">
                <label
                  htmlFor="slug"
                  className="block text-sm font-normal text-black dark:text-gray-300"
                >
                  Slug <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="slug"
                  name="slug"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.slug}
                  className="focus:ring-opacity-20 block w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-3 font-mono text-sm text-gray-900 placeholder-gray-500 transition-colors duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500"
                  placeholder="e.g., math-agent"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  URL-friendly identifier (lowercase letters, numbers, and
                  hyphens only)
                </p>
                {formik.touched.slug && formik.errors.slug && (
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
                    {formik.errors.slug}
                  </p>
                )}
              </div>

              {/* Description Field */}
              <div className="space-y-2 lg:col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-normal text-black dark:text-gray-300"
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
                  className="focus:ring-opacity-20 block w-full resize-none rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                  placeholder="Describe the agent's capabilities and purpose..."
                />
                {formik.touched.description && formik.errors.description && (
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
                    {formik.errors.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* System Instructions Section */}
          <div className="mb-8">
<h2
  className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-normal 
             bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] bg-clip-text text-transparent 
             dark:border-primary-dark/30"
>              System Instructions
            </h2>
            <div className="space-y-2">
              <label className="block text-sm font-normal text-gray-700 dark:text-gray-300">
                System Instructions <span className="text-red-500">*</span>
              </label>
              <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
                Define how the agent should behave and what role it should play
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={instructionInput}
                  onChange={(e) => setInstructionInput(e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleAddInstruction)}
                  className="focus:ring-opacity-20 flex-1 rounded-md border border-[#E0E3EA] bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-500 transition-colors duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500"
                  placeholder="Enter system instruction and press Enter"
                />
<button
  type="button"
  onClick={handleAddInstruction}
  className="flex items-center gap-2 rounded-lg 
             bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF]
             px-4 py-3 text-white font-medium
             transition-all duration-300 hover:opacity-90 
             focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20"
>
  <FiPlus size={16} className="text-white" />
  Add
</button>
              </div>
              <div className="mt-4 space-y-2">
                {formik.values.systemInstructions.map((instruction, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-800">
                        <span className="text-xs font-medium text-blue-600 dark:text-blue-300">
                          {index + 1}
                        </span>
                      </div>
                      <span className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                        {instruction}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveInstruction(instruction)}
                      className="ml-3 flex-shrink-0 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
              {formik.touched.systemInstructions &&
                formik.errors.systemInstructions && (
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
                    {formik.errors.systemInstructions}
                  </p>
                )}
            </div>
          </div>

          {/* Tools Selection Section */}
          <div className="mb-8">
<h2
  className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-normal 
             bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] bg-clip-text text-transparent 
             dark:border-primary-dark/30"
>              Available Tools
            </h2>
            <div className="space-y-2">
              <label className="block text-sm font-normal text-black dark:text-gray-300">
                Available Tools
              </label>
              <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
                Choose the tools this agent can use to perform tasks
              </p>
              {isLoadingTools ? (
                <div className="animate-pulse">
                  <div className="h-12 w-full rounded-lg bg-[#bab9ff]/20 dark:bg-gray-700"></div>
                  <div className="mt-2 h-4 w-32 rounded bg-[#bab9ff]/20 dark:bg-gray-700"></div>
                </div>
              ) : (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsToolDropdownOpen(!isToolDropdownOpen)}
                    className="focus:ring-opacity-20 relative w-full rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-left text-sm text-primary-dark transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-primary-medium"
                  >
                    <span
                      className={
                        formik.values.skills.length === 0
                          ? "text-gray-500 dark:text-gray-400"
                          : ""
                      }
                    >
                      {formik.values.skills.length === 0
                        ? "Select tools for this agent..."
                        : `${formik.values.skills.length} tool(s) selected: ${getSelectedToolNames()}`}
                    </span>
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
                      <svg
                        className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${
                          isToolDropdownOpen ? "rotate-180" : ""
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

                  {isToolDropdownOpen && (
                    <div className="absolute z-10 mt-2 w-full rounded-lg border border-[#bab9ff]/30 bg-white shadow-lg shadow-primary-medium/10 dark:border-gray-600 dark:bg-gray-700">
                      <div className="max-h-60 overflow-y-auto p-2">
                        {availableTools.map((tool: Tool) => (
                          <label
                            key={tool.id}
                            className="flex cursor-pointer items-center rounded-md px-3 py-2 transition-colors duration-150 hover:bg-[#bab9ff]/10 dark:hover:bg-gray-600"
                          >
                            <input
                              type="checkbox"
                              checked={formik.values.skills.includes(tool.id)}
                              onChange={() => handleToolToggle(tool.id)}
                              className="h-4 w-4 rounded border-[#bab9ff]/30 text-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-500 dark:bg-gray-600 dark:focus:ring-primary-medium"
                            />
                            <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                              {tool.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {formik.touched.skills && formik.errors.skills && (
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
                  {formik.errors.skills}
                </p>
              )}
            </div>
          </div>
{/* Is Public Field */}
<div className="space-y-2 flex flex-row  gap-2 mb-4">

  <input
    type="checkbox"
    id="is_public"
    name="is_public"
    checked={formik.values.is_public}
    onChange={(e) => formik.setFieldValue("is_public", e.target.checked)}
    className="h-5 w-5 rounded border-[#bab9ff]/30 text-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:focus:ring-primary-medium"
  />
    <label
    htmlFor="is_public"
    className="block text-sm font-normal text-black dark:text-gray-300"
  >
    Is Public
  </label>
</div>

{/* Roles Field */}
<div className="space-y-2 lg:col-span-2">
  <label
    htmlFor="roles"
    className="block text-sm font-normal text-black dark:text-gray-300"
  >
    Roles (comma separated)
  </label>
  <input
    type="text"
    id="roles"
    name="roles"
    value={rolesInput}
    onChange={(e) => setRolesInput(e.target.value)}
    placeholder="e.g., admin, editor, viewer"
    className="focus:ring-opacity-20 block w-full rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
  />
</div>
<div className="space-y-2 lg:col-span-2 mt-4">
  <label
    htmlFor="roles"
    className="block text-sm font-normal text-black dark:text-gray-300"
  >
    ManagedBy 
  </label>
  <Multiselect
            options={userOptions}
            selectedValues={formik.values.managedBy}
            onSelect={(selectedList) =>
              formik.setFieldValue('managedBy', selectedList)
            }
            onRemove={(selectedList) =>
              formik.setFieldValue('managedBy', selectedList)
            }
            displayValue="name"
            onSearch={async (query) => {
              if (query.length >= 2) {
const results = await fetchUsers(query, "managedBy");
                setUserOptions(results);
              }
            }}
            placeholder="Search and select users..."
            className="bg-white rounded-md"
            emptyRecordMsg="Type to search users"
          />
</div>
<div className="space-y-2 lg:col-span-2">
  <label
    htmlFor="roles"
    className="block text-sm font-semibold text-primary-dark dark:text-gray-300"
  >
    Admins 
  </label>
  <Multiselect
            options={adminOptions}
            selectedValues={formik.values.admins}
            onSelect={(selectedList) =>
              formik.setFieldValue('admins', selectedList)
            }
            onRemove={(selectedList) =>
              formik.setFieldValue('admins', selectedList)
            }
            displayValue="name"
            onSearch={async (query) => {
              if (query.length >= 2) {
                const results = await fetchUsers(query,"admins");
                setAdminOptions(results);
              }
            }}
            placeholder="Search and select users..."
            emptyRecordMsg="Type to search users"
          />
</div>
          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 border-t border-[#bab9ff]/30 pt-6 dark:border-primary-dark/30">
<button
  type="button"
  onClick={handleResetForm}
  className="relative rounded-lg bg-white px-[1px] py-[1px] transition-all duration-300 
             hover:shadow-md focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20
             dark:bg-gray-700 dark:hover:bg-gray-600 border-2 border-[#D946EF]/30 dark:border-gray-600"
>
  <span className="block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-transparent 
                   bg-clip-text bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
                   dark:bg-gray-700">
    Reset Form
  </span>

</button>

<button
  type="button"
  onClick={() => router.push("/chatbots/create")}
  className="focus:ring-opacity-20 rounded-lg border border-[#bab9ff]/30 bg-white px-6 py-3 text-sm font-semibold 
             transition-all duration-200 hover:bg-[#bab9ff]/10 focus:ring-2 focus:ring-[#bab9ff]/50 
             dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600"
>
  <span className="bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] bg-clip-text text-transparent">
    Go to Chat Create
  </span>
</button>

<button
  type="submit"
  disabled={!formik.isValid || isLoading}
  className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg 
              bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
              px-8 py-3 text-sm font-medium text-white 
              transition-all duration-300 hover:scale-105 hover:opacity-90 
              hover:shadow-lg hover:shadow-[#A855F7]/30 
              focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 
              disabled:cursor-not-allowed disabled:opacity-50`}
>
  {isLoading ? (
    <>
      <svg
        className="mr-2 h-4 w-4 animate-spin text-white"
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
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      {agentData ? "Updating..." : "Creating..."}
    </>
  ) : (
    agentData ? "Update Agent" : "Create Agent"
  )}
</button>

          </div>
        </form>
      </div>
    </div>
  );
};

export default AgentForm;
