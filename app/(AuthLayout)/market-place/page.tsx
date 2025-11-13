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
} from "lucide-react";
import Link from "next/link";
import { MARKET_PLACE_TEMP_DATA } from "@/utils/constant";
import { getCookie } from "cookies-next";
import { serverFetch } from "@/utils/action";
import _, { set } from "lodash";
import Loader from "@/components/Loader";
import { useRouter } from "next/navigation";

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
            "bg-green-100 text-green-800 border-green-200 cursor-default",
          icon: (
            <div className="mr-1.5 h-2 w-2 rounded-full bg-green-500"></div>
          ),
          isButton: false,
        };
      case "PENDING":
        return {
          text: "Requested",
          className:
            "bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default",
          icon: <Clock className="mr-1.5 h-3 w-3" />,
          isButton: false,
        };
      case "requested":
        return {
          text: "Pending",
          className:
            "bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default",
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
// const AdminBadge = ({ admins }: { admins: any[] }) => {
//   console.log(admins, "admins");
//   if (admins?.length > 1) {
//     return (
//       <div className="flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-700">
//         <User className="w-3 h-3 mr-1" />
//         {admins?.length} Admins
//       </div>
//     );
//   }
//   return (
//     <div className="flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-700">
//       <User className="w-3 h-3 mr-1" />
//       {admins?.length > 0 && admins[0]?.name}
//     </div>
//   );
// };

// const AdminBadge = ({ admins }: { admins: any[] }) => {
//   const adminCount = admins?.length || 0;
//   const adminName = admins?.[0]?.name;

//   return (
//     <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-700 group relative">
//       <User className="w-3 h-3 flex-shrink-0" />
//       {adminCount > 1 ? (
//         <span>{adminCount} Admins</span>
//       ) : (
//         <span>{adminName || 'Admin'}</span>
//       )}
//       <div className="relative">
//         <Info className="w-3 h-3 text-gray-500 cursor-pointer" />
//         <div className="absolute hidden group-hover:block top-6 -right-1 z-10 w-max max-w-[200px] transform rounded-md bg-gray-800 p-2 text-xs text-white shadow-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
//           If you have any queries, please contact the admins for assistance.
//         </div>
//       </div>
//     </div>
//   );
// };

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
            {adminNames.map((name, index) => (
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
export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<
    "All" | "Public" | "Restricted" | "Limited"
  >("All");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "available" | "requested" | "pending" | "approved"
  >("all");
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [Reqloading, setReqLoading] = useState<string | null>(null);

  const handleStatusAction = async (accessSlug: number) => {
    console.log(`Action triggered for access slug: ${accessSlug}`);

    try {
      // setLoading(true);
      setReqLoading(accessSlug);
      const userId = await getCookie("userId");

      const response = await serverFetch(
        `/create-agent-access-request`,
        {
          slug: accessSlug,
          user: userId,
        },
        {
          cache: "no-store",
        },
      );
      if (response.error) {
        // setLoading(false);
        setReqLoading(null);

        throw new Error(response.error.message);
      }
      console.log(response, "request marketplace agents");
      // setLoading(false);

      setAgents((prevAgents) =>
        prevAgents.map((agent) => {
          if (agent?.access?.slug === accessSlug) {
            console.log("✅ Updating agent:", agent.access.slug, "to pending");

            return {
              ...agent,
              access: {
                ...agent.access,
                value: "PENDING", // no need for `as const` here
              },
            };
          }

          console.log("⏩ Not updating agent:", agent.access?.slug);
          return agent;
        }),
      );

      setReqLoading(null);

      return response;
    } catch (error: any) {
      console.log(error, "error");
      // setLoading(false);
      setReqLoading(null);

      // throw new Error(error.message);
    }
  };

  const filteredAgents = agents.filter((agent) => {
    const agentStatus = (agent?.access?.value ?? "available").toLowerCase();
    const matchesSearch =
      agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === "All" ||
      (agent?.is_public ? "Public" : "Restricted") === filterType;

    // Corrected status filter logic
    const matchesStatus =
      filterStatus === "all" || agentStatus === filterStatus;

    // Add a check for "pending" and "requested" to be considered the same
    // if (filterStatus === 'pending') {
    //   return matchesSearch && matchesType && (agentStatus === 'pending' || agentStatus === 'requested');
    // }

    return matchesSearch && matchesType && matchesStatus;
  });
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const userId = await getCookie("userId");

        const response = await serverFetch(
          `/get-marketplace-agents/${userId}`,
          {},
          {
            cache: "no-store",
          },
          "GET",
        );
        if (response.error) {
          setLoading(false);
          throw new Error(response.error.message);
        }
        console.log(response, "marketplace agents");
        setLoading(false);

        setAgents(response?.data?.agents[0] || []);
        return response;
      } catch (error: any) {
        console.log(error, "error");
        setLoading(false);

        throw new Error(error.message);
      }
    })();
  }, []);
  useEffect(() => {}, [agents]);

  if (loading) {
    return (
      <Loader
        fullScreen={true}
        size="md"
        variant="wave"
        text="Smart agents on the way..."
      />
    );
  }
  const router = useRouter();

  console.log(agents, "agents");
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 mt-3">
          <button
            onClick={() => router.back()}
            className="group mb-2 flex items-center gap-2 text-blue-600 transition-all duration-300 hover:text-blue-800"
          >
            <ArrowLeft
              size={20}
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />
            <span className="text-sm font-semibold">Go Back</span>
          </button>
        </div>
        <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">Agent Store</h1>
          <p className="text-md mt-2 text-gray-500">
            Discover and deploy AI agents to automate your business processes.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative max-w-lg flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search agents by title, description, or admin..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 py-2.5 pr-3 pl-10 text-sm placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex gap-4">
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Filter className="h-4 w-4 text-gray-400" />
              </div>
              <select
                value={filterType}
                onChange={(e) =>
                  setFilterType(
                    e.target.value as
                      | "All"
                      | "Public"
                      | "Restricted"
                      | "Limited",
                  )
                }
                className="block w-full min-w-[140px] cursor-pointer appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pr-8 pl-10 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="All">All Types</option>
                <option value="Public">Public</option>
                <option value="Restricted">Restricted</option>
                {/* <option value="Limited">Limited</option> */}
              </select>
            </div>
            <div className="relative">
              <select
                value={filterStatus}
                // Use consistent casing to set filter status state
                onChange={(e) =>
                  setFilterStatus(
                    e.target.value.toLowerCase() as
                      | "all"
                      | "available"
                      | "requested"
                      | "pending"
                      | "approved",
                  )
                }
                className="block w-full min-w-[140px] cursor-pointer appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pr-8 pl-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="available">Available</option>
                {/* <option value="requested">Requested</option> */}
                <option value="pending">Requested</option>
                <option value="approved">Approved</option>
              </select>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredAgents.length === 0 ? (
              <div className="col-span-1 py-12 text-center md:col-span-2 lg:col-span-3">
                <div className="mb-2 text-gray-400">
                  <Search className="mx-auto h-10 w-10" />
                </div>
                <p className="text-lg text-gray-500">
                  No agents found matching your criteria
                </p>
              </div>
            ) : (
              filteredAgents.map((agent) => (
                <div
                  key={agent._id?.$oid}
                  className="flex flex-col rounded-lg border border-gray-200 bg-gray-50 p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
                >
                  <div className="mb-4 flex items-start gap-4">
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
                      <img
                        src={
                          agent?.icon ||
                          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s"
                        }
                        alt={agent?.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                          target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center text-gray-400"><svg class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path></svg></div>`;
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-grow">
                      {" "}
                      {/* 👈 important: prevent overflow */}
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="line-clamp-2 text-lg font-bold text-gray-900">
                          {_.startCase(agent?.name)}
                        </h3>
                        <TypeBadge
                          type={
                            agent?.is_public
                              ? "Public"
                              : ("Restricted" as
                                  | "Public"
                                  | "Restricted"
                                  | "Limited")
                          }
                        />
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm break-words text-gray-500">
                        {agent?.description}
                      </p>
                    </div>
                  </div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>
                        {agent?.access?.value &&
                        agent.access.value.toUpperCase() !== "NOT_FOUND"
                          ? agent.access.value.charAt(0).toUpperCase() +
                            agent.access.value.slice(1).toLowerCase()
                          : "Available"}
                      </span>{" "}
                    </div>
                    <AdminBadge admins={agent?.admins} />
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-gray-200 pt-4">
                    <Link href={`/market-place/${agent?.slug}`} passHref>
                      <div className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800">
                        Read More
                        <svg
                          className={`ml-1 h-4 w-4 transition-transform duration-200`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 9l-7 7-7-7"
                          ></path>
                        </svg>
                      </div>
                    </Link>
                    <StatusButton
                      status={
                        agent?.is_public
                          ? "APPROVED"
                          : Reqloading && Reqloading === agent?.access?.slug
                            ? "loading"
                            : (agent?.access?.value ?? "available")
                      }
                      onAction={() => handleStatusAction(agent?.access?.slug)}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        {filteredAgents?.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm font-medium text-gray-600">
            <button
              onClick={() => setFilterStatus("available")}
              className={`rounded-lg px-4 py-2 transition-colors duration-200 ${filterStatus === "available" ? "bg-blue-600 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"}`}
            >
              Available
            </button>
            {/* <button onClick={() => setFilterStatus('requested')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'requested' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Requested
            </button> */}
            <button
              onClick={() => setFilterStatus("pending")}
              className={`rounded-lg px-4 py-2 transition-colors duration-200 ${filterStatus === "pending" ? "bg-blue-600 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"}`}
            >
              Requested
            </button>
            <button
              onClick={() => setFilterStatus("approved")}
              className={`rounded-lg px-4 py-2 transition-colors duration-200 ${filterStatus === "approved" ? "bg-blue-600 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"}`}
            >
              Approved
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
