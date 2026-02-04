"use client";
import React, { useEffect, useState } from "react";
import {
  Search,
  Filter,
  User,
  Clock,
  Shield,
  Lock,
  Info,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import _, { set } from "lodash";
import Loader from "@/components/Loader";
import { useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import { serverFetch } from "@/utils/action";

interface Agent {
  id: number;
  title: string;
  admins: string[];
  description: string;
  type: "Public" | "Restricted" | "Limited";
  status: "available" | "requested" | "pending" | "approved";
  tools: string[];
  image: string;
  confluenceLink: string;
  version: string;
  changelog: {
    version: string;
    changes: string;
  }[];
}

// const mockAgents: any[] = MARKET_PLACE_TEMP_DATA?.data?.agents[0] || [];

const StatusButton = ({
  status,
  onAction,
}: {
  status:
  | "available"
  | "requested"
  | "PENDING"
  | "APPROVED"
  | "loading"
  | "REJECTED";
  onAction: () => void;
}) => {
  const getButtonProps = () => {
    switch (status) {
      case "loading":
        return {
          text: "Loading...",
          className: "bg-gray-100 text-gray-800 border-gray-200 cursor-default",
          icon: <div className="mr-1.5 h-2 w-2 rounded-full bg-gray-500"></div>,
        };
      case "APPROVED":
        return {
          text: "Approved",
          className:
            "bg-green-100 text-green-800 border-green-200 cursor-default dark:text-black",
          icon: (
            <div className="mr-1.5 h-2 w-2 rounded-full bg-green-500"></div>
          ),
          isButton: false,
        };
      case "PENDING":
        return {
          text: "Requested",
          className:
            "bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default dark:text-black",
          icon: <Clock className="mr-1.5 h-3 w-3" />,
          isButton: false,
        };
      case "requested":
        return {
          text: "Pending",
          className:
            "bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default dark:text-black",
          icon: <Clock className="mr-1.5 h-3 w-3" />,
          isButton: false,
        };
      case "available":
      case "REJECTED":
      default:
        return {
          text: "Request",
          className:
            "inline-flex cursor-pointer transform items-center rounded-lg bg-primary-medium p-2 text-lg text-white transition-all duration-200 hover:scale-105 hover:bg-primary hover:shadow-lg hover:shadow-primary-medium/25 focus:ring-4 focus:ring-[#bab9ff]/50 focus:outline-none",
          icon: null,
          isButton: true,
        };
    }
  };

  const { text, className, icon, isButton } = getButtonProps();

  const commonClasses =
    "inline-flex items-center justify-center px-3 py-1.5 rounded-md text-xs font-medium";

  if (isButton) {
    return (
      <button onClick={onAction} className={`${commonClasses} ${className}`}>
        {icon}
        {text}
      </button>
    );
  } else {
    return (
      <span className={`${commonClasses} ${className}`}>
        {icon}
        {text}
      </span>
    );
  }
};

const TypeBadge = ({ type }: { type: "Public" | "Restricted" | "Limited" }) => {
  const getTypeStyles = () => {
    switch (type) {
      case "Public":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Restricted":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "Limited":
        return "bg-purple-100 text-purple-800 border-purple-200";
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case "Public":
        return <User className="mr-1 h-3 w-3" />;
      case "Restricted":
        return <Shield className="mr-1 h-3 w-3" />;
      case "Limited":
        return <Lock className="mr-1 h-3 w-3" />;
    }
  };

  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getTypeStyles()}`}
    >
      {getTypeIcon()}
      {type}
    </div>
  );
};
const InfoTooltip = () => (
  <div className="group relative ml-1">
    <Info className="h-4 w-4 cursor-pointer text-gray-400" />
    <span className="absolute bottom-full left-1/2 mb-2 hidden w-max -translate-x-1/2 rounded-md bg-gray-700 p-2 text-xs text-white shadow-md group-hover:block">
      If you have any queries, please contact admins.
    </span>
  </div>
);

const AdminBadge = ({ admins }: { admins: any[] }) => {
  const adminCount = admins?.length || 0;
  const adminNames = admins?.map((admin) => admin.name) || [];
  const firstName = adminNames[0];
  const remainingCount = adminCount > 1 ? `+${adminCount - 1} ` : "";

  return (
    <div
      className={`group relative flex cursor-pointer items-center gap-1.5 rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700 ${adminCount === 0 ? "hidden" : ""}`}
    >
      <User className="h-3 w-3 flex-shrink-0" />

      {/* Display name and count */}
      <span>
        {adminCount > 0 ? (
          <>
            {firstName} {remainingCount}
          </>
        ) : (
          "No Approvers Assigned"
        )}
      </span>

      {/* Tooltip on hover */}
      <div className="relative">
        <Info className="h-3 w-3 flex-shrink-0 text-gray-500" />
        <div className="absolute top-6 -right-1 z-10 hidden w-max max-w-[200px] transform rounded-md bg-gray-800 p-2 text-xs text-white opacity-0 shadow-lg transition-opacity duration-300 group-hover:block group-hover:opacity-100">
          <p className="mb-1 font-bold">Approvers:</p>
          <ul className="list-inside list-disc space-y-0.5">
            {adminNames?.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ul>
          <hr className="my-2 border-gray-600" />
          <p className="mt-1">
            If you have any queries, please contact the approvers for
            assistance.
          </p>
        </div>
      </div>
    </div>
  );
};

interface AgentStoreContentProps {
  basePath?: string;
  agents: any[];
  isLoading: boolean;
  onAccessRequest: (slug: string) => Promise<any>;
}

const AgentCard = ({
  agent,
  basePath,
  Reqloading,
  handleStatusAction,
}: {
  agent: any;
  basePath: string;
  Reqloading: string | null;
  handleStatusAction: (slug: any) => void;
}) => {
  const statusLabel = agent?.is_public
    ? "Approved"
    : agent?.access?.value && agent.access.value.toUpperCase() !== "NOT_FOUND"
      ? agent.access.value.charAt(0).toUpperCase() +
      agent.access.value.slice(1).toLowerCase()
      : "Available";
  console.log(agent, "agent---------------------------------");
  return (
    <div
      key={agent._id?.$oid}
      className="relative flex flex-col rounded-2xl border border-gray-200 dark:border-[#313131] bg-white dark:bg-[#373838] p-6 transition-all duration-200 ease-out hover:scale-[0.9] hover:shadow-lg"
    >
      {/* Top badges */}
      <div className="mb-6 flex items-center justify-between">
        <TypeBadge type={agent?.is_public ? "Public" : "Restricted"} />
        <span className="text-xs font-semibold text-gray-500 dark:text-white">
          {statusLabel}
        </span>
      </div>

      {/* Icon */}
      <div className="mb-4 flex justify-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50">
          <img
            src={
              agent?.icon ||
              "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s"
            }
            alt={agent?.name}
            className="h-7 w-7 object-contain"
          />
        </div>
      </div>

      {/* Title */}
      <h3 className="text-center text-lg font-semibold text-gray-900 dark:text-[#AFAFAF]">
        {_.startCase(agent?.name)}
      </h3>

      {/* Description */}
      <p className="mt-2 line-clamp-3 text-center text-sm text-gray-500 dark:text-white">
        {agent?.description}
      </p>

      {/* Admin */}
      {agent?.admins?.length > 0 && (
        <div className="mt-4 flex justify-center">
          <AdminBadge admins={agent.admins} />
        </div>
      )}

      {/* Divider */}
      <div className="my-5 h-px w-full bg-gray-100" />

      {/* Actions */}
      <div className="mt-auto flex items-center justify-between">
        <Link
          href={`${basePath}/${agent?.slug}`}
          className="text-sm font-medium text-indigo-600 hover:underline dark:text-gray-300 dark:hover:text-gray-200
"
        >
          View details
        </Link>

        <StatusButton
          status={
            agent?.is_public
              ? "APPROVED"
              : Reqloading === agent?.access?.slug
                ? "loading"
                : (agent?.access?.value ?? "available")
          }
          onAction={() => handleStatusAction(agent?.access?.slug)}
        />
      </div>
    </div>
  );
};

export default function AgentStoreContent({
  basePath = "/agent-store",
  agents = [],
  isLoading = false,
  onAccessRequest,
}: AgentStoreContentProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [storeFilter, setStoreFilter] = useState<
    "All" | "Agent" | "ChatAssistant"
  >("ChatAssistant");
  const [filterType, setFilterType] = useState<
    "All" | "Public" | "Restricted" | "Limited"
  >("All");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "available" | "requested" | "pending" | "approved"
  >("all");
  const [agentsStore, setAgentsStore] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // Local state for optimistic updates on the agent list
  const [localAgents, setLocalAgents] = useState<any[]>([]);
  const [Reqloading, setReqLoading] = useState<string | null>(null);
  const isAgentStore = storeFilter === "Agent" || storeFilter === "All";
  const isChatAssistantStore = storeFilter === "ChatAssistant";

  const visibleAgents =
    storeFilter === "ChatAssistant" ? agentsStore : localAgents;
  // Sync local agents with prop agents when they change
  useEffect(() => {
    setLocalAgents(agents);
  }, [agents]);

  const handleStatusAction = async (accessSlug: any) => {
    console.log(`Action triggered for access slug: ${accessSlug}`);

    try {
      setReqLoading(accessSlug);

      const response = await onAccessRequest(accessSlug);

      if (response?.error) {
        setReqLoading(null);
        throw new Error(response.error.message);
      }

      console.log(response, "request marketplace agents");

      setLocalAgents((prevAgents) =>
        prevAgents?.map((agent) => {
          if (agent?.access?.slug === accessSlug) {
            console.log("✅ Updating agent:", agent.access.slug, "to pending");

            return {
              ...agent,
              access: {
                ...agent.access,
                value: "PENDING",
              },
            };
          }
          return agent;
        }),
      );
      setAgentsStore((prevAgents) =>
        prevAgents?.map((agent) => {
          if (agent?.access?.slug === accessSlug) {
            console.log("✅ Updating agent:", agent.access.slug, "to pending");

            return {
              ...agent,
              access: {
                ...agent.access,
                value: "PENDING",
              },
            };
          }
          return agent;
        }),
      );
      setReqLoading(null);
      return response;
    } catch (error: any) {
      console.log(error, "error");
      setReqLoading(null);
    }
  };

  const handleChatAssistantRequest = async (accessSlug: any) => {
    try {
      setReqLoading(accessSlug);
      const response = await onAccessRequest(accessSlug);

      if (response?.error) {
        setReqLoading(null);
        throw new Error(response.error.message);
      }

      setAgentsStore((prevAgents) =>
        prevAgents?.map((agent) => {
          if (agent?.access?.slug === accessSlug) {
            return {
              ...agent,
              access: {
                ...agent.access,
                value: "PENDING",
              },
            };
          }
          return agent;
        }),
      );

      setReqLoading(null);
    } catch (error) {
      console.error(error);
      setReqLoading(null);
    }
  };
  const filteredAgents = visibleAgents.filter((agent) => {
    const agentStatus = (agent?.access?.value ?? "available").toLowerCase();

    const matchesSearch =
      agent?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent?.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === "All" ||
      (agent?.is_public ? "Public" : "Restricted") === filterType;

    const matchesStatus =
      filterStatus === "all" || agentStatus === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  const isChatAssistant = storeFilter === "ChatAssistant";
  const resolvedType = isChatAssistant ? "chatassistant" : "agent";


  const approvedAgents = filteredAgents
    .filter(
      (agent) => agent?.is_public || agent?.access?.value === "APPROVED"
    )
  const approvedAgentsToRender = isChatAssistant
    ? approvedAgents
    : approvedAgents.slice(0, 4);



  const otherAgents = filteredAgents.filter(
    (agent) => !(agent?.is_public || agent?.access?.value === "APPROVED")
  );
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const userId = await getCookie("userId");
        const teamsUserId = localStorage.getItem("userId");
        const response = await serverFetch(
          `/get-marketplace-agents/ASSISTANT/${userId && userId != "undefined" ? userId : teamsUserId}`,
          {},
          {
            cache: "no-store",
          },
          "GET",
        );
        if (response.error) {
          console.error(response.error.message);
        }
        setAgentsStore(response?.data?.agents[0] || []);
      } catch (error: any) {
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAccessRequest = async (slug: string) => {
    const userId = await getCookie("userId");
    const teamsUserId = localStorage.getItem("userId");

    return await serverFetch(
      `/create-agent-access-request`,
      {
        slug: slug,
        user: userId && userId != "undefined" ? userId : teamsUserId,
      },
      {
        cache: "no-store",
      },
    );
  };

  const approvedSectionTitle = (() => {
    if (storeFilter === "ChatAssistant") return "Approved Assistants";
    return "Approved Agents";
  })();
  const otherSectionTitle =
    storeFilter === "ChatAssistant"
      ? "Assistants (Available & Requested)"
      : "Agents (Available & Requested)";




  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white dark:bg-[#0B0B14]">
        <img
          src="/assets/VGen Logo.gif"
          alt="VGen AI Logo Animation"
          className="mb-6 h-32 w-32 object-contain"
        />

        <p className="px-4 text-center text-lg font-medium text-gray-700 dark:text-white">
          Smart agents on the way...
        </p>
      </div>
    );
  }
  // console.log(approvedAgentsToRender?.length == 0, "dd")
  return (
    <div className="min-h-screen font-sans dark:bg-[#212121]">
      <div className="">
        <div className="px-4 pb-6 sm:py-6 sm:px-6 lg:px-8">
          <div className="mt-5 flex items-center gap-3 sm:mt-0">
            {/* <button
              onClick={() => router.back()}
              className="group rounded-full p-2 transition-colors hover:bg-gray-100"
              aria-label="Go back"
            >
              <ArrowLeft
                size={20}
                className="text-[#4C2899] transition-transform duration-200 group-hover:-translate-x-1"
              />
            </button> */}

            <h1 className="text-xl font-normal text-[#4C2899] dark:text-[#AFAFAF] sm:text-2xl md:text-3xl">
              Assistant Store
            </h1>
          </div>

          <p className="text-md mt-2 text-gray-500 dark:text-white">
            Discover and deploy AI assistants to automate your business processes.
          </p>
        </div>
      </div>
      <div className="px-4 sm:px-6 lg:px-8">


        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative max-w-xl flex-1">
            <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search assistants..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-[#313131] py-2.5 pr-3 pl-10 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-[#2F2F2F] dark:placeholder:text-white dark:text-white dark:focus:ring-[#313131]"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-nowrap gap-3">
            {/* <select
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value as any)}
              className="flex-1 min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="All">All Agents</option>
              <option value="Agent">Agent</option>
              <option value="ChatAssistant">Chat Assistant</option>
            </select> */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="flex-1 min-w-0 rounded-lg border border-gray-300 bg-white dark:bg-[#2F2F2F] dark:border-[#313131] dark:text-white px-3 py-2.5 text-sm"
            >
              <option value="All">All Types</option>
              <option value="Public">Public</option>
              <option value="Restricted">Restricted</option>
            </select>

            {/* <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value.toLowerCase() as any)
              }
              className="flex-1 min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="all">All Status</option>
             
              <option value="pending">Requested</option>
             
            </select> */}
          </div>
        </div>
        {approvedAgents.length > 0 && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-[#AFAFAF]">
                {approvedSectionTitle}
              </h2>

              {storeFilter !== "ChatAssistant" && (
                <Link
                  href="/myagents"
                  className="text-sm font-medium text-indigo-600 hover:underline"
                >
                  View all
                </Link>
              )}
            </div>


            <div className="mb-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {approvedAgentsToRender.map((agent) => (
                <AgentCard
                  key={agent._id?.$oid}
                  agent={agent}
                  basePath={`/${resolvedType}-store`}
                  Reqloading={Reqloading}
                  handleStatusAction={handleStatusAction}
                />
              ))}
            </div>
          </>
        )}


        {otherAgents.length > 0 && (
          <>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-[#AFAFAF]">
                {otherSectionTitle}
              </h2>
            </div>

            <div className="mb-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {otherAgents.map((agent) => (
                <AgentCard
                  key={agent._id?.$oid}
                  agent={agent}
                  basePath={`/${resolvedType}-store`}
                  Reqloading={Reqloading}
                  handleStatusAction={handleStatusAction}
                />
              ))}
            </div>
          </>
        )}


        {(approvedAgentsToRender?.length === 0 && otherAgents?.length === 0) && (
          <div className="col-span-full text-center py-16">
            <Search className="h-12 w-12 mx-auto text-gray-400 mb-3" />
            <p className="text-md text-gray-500">
              No assistants found matching your criteria
            </p>
          </div>
        )}


        {/* <AgentStoreContent
          basePath="/chatassistant-store"
          agents={agents}
          isLoading={loading}
          onAccessRequest={handleAccessRequest}
        /> */}
        {/* {filteredAgents?.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm font-medium text-gray-600">
            <button onClick={() => setFilterStatus('available')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'available' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Available
            </button>
            <button onClick={() => setFilterStatus('requested')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'requested' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Requested
            </button>
            <button onClick={() => setFilterStatus('pending')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'pending' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Requested
            </button>
            <button onClick={() => setFilterStatus('approved')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'approved' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Approved
            </button>
          </div>
        )} */}
      </div>
    </div>
  );
}
