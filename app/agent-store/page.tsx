"use client"
import React, { useEffect, useState } from 'react';
import { Search, Filter, User, Clock, Shield, Lock, Info, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { MARKET_PLACE_TEMP_DATA } from '@/utils/constant';
import { getCookie } from 'cookies-next';
import { serverFetch } from '@/utils/action';
import _, { set } from 'lodash';
import Loader from '@/components/Loader';
import { useRouter } from 'next/navigation';

interface Agent {
  id: number;
  title: string;
  admins: string[];
  description: string;
  type: 'Public' | 'Restricted' | 'Limited';
  status: 'available' | 'requested' | 'pending' | 'approved';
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

const StatusButton = ({ status, onAction }: {
  status: 'available' | 'requested' | 'PENDING' | 'APPROVED' | "loading" | "REJECTED";
  onAction: () => void;
}) => {
  const getButtonProps = () => {
    switch (status) {
      case 'loading':
        return {
          text: 'Loading...',
          className: 'bg-gray-100 text-gray-800 border-gray-200 cursor-default',
          icon: <div className="w-2 h-2 bg-gray-500 rounded-full mr-1.5"></div>,
        };
      case 'APPROVED':
        return {
          text: 'Approved',
          className: 'bg-green-100 text-green-800 border-green-200 cursor-default',
          icon: <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></div>,
          isButton: false,
        };
      case 'PENDING':
        return {
          text: 'Requested',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default',
          icon: <Clock className="w-3 h-3 mr-1.5" />,
          isButton: false,
        };
      case 'requested':
        return {
          text: 'Pending',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default',
          icon: <Clock className="w-3 h-3 mr-1.5" />,
          isButton: false,
        };
      case 'available':
      case 'REJECTED':
      default:
        return {
          text: 'Request',
          className: "inline-flex cursor-pointer transform items-center rounded-lg bg-primary-medium p-2 text-lg text-white transition-all duration-200 hover:scale-105 hover:bg-primary hover:shadow-lg hover:shadow-primary-medium/25 focus:ring-4 focus:ring-[#bab9ff]/50 focus:outline-none",
          icon: null,
          isButton: true,
        };
    }
  };

  const { text, className, icon, isButton } = getButtonProps();

  const commonClasses = 'inline-flex items-center justify-center px-3 py-1.5 rounded-md text-xs font-medium';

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

const TypeBadge = ({ type }: { type: 'Public' | 'Restricted' | 'Limited' }) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'Public':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Restricted':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Limited':
        return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case 'Public':
        return <User className="w-3 h-3 mr-1" />;
      case 'Restricted':
        return <Shield className="w-3 h-3 mr-1" />;
      case 'Limited':
        return <Lock className="w-3 h-3 mr-1" />;
    }
  };

  return (
    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getTypeStyles()}`}>
      {getTypeIcon()}
      {type}
    </div>
  );
};
const InfoTooltip = () => (
  <div className="relative group ml-1">
    <Info className="w-4 h-4 text-gray-400 cursor-pointer" />
    <span className="absolute hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-2 w-max rounded-md bg-gray-700 p-2 text-xs text-white shadow-md">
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
  const adminNames = admins?.map(admin => admin.name) || [];
  const firstName = adminNames[0];
  const remainingCount = adminCount > 1 ? `+${adminCount - 1} ` : '';

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-700 group relative cursor-pointer ${adminCount === 0 ? 'hidden' : ''}`}>
      <User className="w-3 h-3 flex-shrink-0" />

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
        <Info className="w-3 h-3 text-gray-500 flex-shrink-0" />
        <div className="absolute hidden group-hover:block top-6 -right-1 z-10 w-max max-w-[200px] transform rounded-md bg-gray-800 p-2 text-xs text-white shadow-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <p className="font-bold mb-1">Approvers:</p>
          <ul className="list-disc list-inside space-y-0.5">
            {adminNames?.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ul>
          <hr className="my-2 border-gray-600" />
          <p className="mt-1">
            If you have any queries, please contact the approvers for assistance.
          </p>
        </div>
      </div>
    </div>
  );
};
export default function Home() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Public' | 'Restricted' | 'Limited'>('All');
  const [filterStatus, setFilterStatus] = useState<'all' | 'available' | 'requested' | 'pending' | 'approved'>('all');
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [Reqloading, setReqLoading] = useState<string | null>(null);

  const handleStatusAction = async (accessSlug: number) => {
    console.log(`Action triggered for access slug: ${accessSlug}`);

    try {
      // setLoading(true);
      setReqLoading(accessSlug);
      const userId = await getCookie("userId");
      const teamsUserId = localStorage.getItem("userId");

      const response = await serverFetch(
        `/create-agent-access-request`,
        {
          "slug": accessSlug,
          "user": userId && userId != "undefined" ? userId : teamsUserId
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
        prevAgents?.map((agent) => {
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
        })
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

  const filteredAgents = agents.filter(agent => {
    const agentStatus = (agent?.access?.value ?? "available").toLowerCase();
    const matchesSearch = agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'All' || (agent?.is_public ? "Public" : "Restricted") === filterType;

    // Corrected status filter logic
    const matchesStatus = filterStatus === 'all' || agentStatus === filterStatus;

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
        const teamsUserId = localStorage.getItem("userId");
        const response = await serverFetch(
          `/get-marketplace-agents/${userId && userId != "undefined" ? userId : teamsUserId}`,
          {
          },
          {
            cache: "no-store",
          },
          "GET"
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

  if (loading) {
    return <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <img
        src="/assets/VGen Logo.gif"
        alt="VGen AI Logo Animation"
        className="w-32 h-32 object-contain mb-6"
      />

      <p className="text-lg text-gray-700 font-medium text-center px-4">
        Smart agents on the way...
      </p>
    </div>
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="bg-white border-b border-gray-200">
        <div className=" px-4 sm:px-6 lg:px-14 py-6">
          {/* <button
            onClick={() => router.back()}
            className="group mb-6 flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-all duration-300 hover:text-[#7a58ff]"
          >
            <ArrowLeft
              size={20}
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />
            <span className="text-sm font-semibold">Go Back</span>
          </button> */}
          <h1 className="text-xl font-normal text-[#4C2899] sm:text-2xl md:text-3xl dark:text-[#E5D9FF]">Agent Store</h1>
          <p className="mt-2 text-md text-gray-500">Discover and deploy AI agents to automate your business processes.</p>
        </div>
      </div>
      <div className=" px-4 sm:px-6 lg:px-14 py-8">
        <div className="mb-4 flex flex-col sm:flex-row gap-4 sm:items-center">
          <div className="relative flex-1 max-w-lg">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search agents by title, description, or admin..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm placeholder-gray-400"
            />
          </div>
          <div className="flex gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-4 w-4 text-gray-400" />
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'All' | 'Public' | 'Restricted' | 'Limited')}
                className="block w-full pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white appearance-none cursor-pointer min-w-[140px]"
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
                onChange={(e) => setFilterStatus(e.target.value.toLowerCase() as 'all' | 'available' | 'requested' | 'pending' | 'approved')}
                className="block w-full pl-3 pr-8 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white appearance-none cursor-pointer min-w-[140px]"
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
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {filteredAgents?.length === 0 ? (
              <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-12">
                <div className="text-gray-400 mb-2">
                  <Search className="h-10 w-10 mx-auto" />
                </div>
                <p className="text-lg text-gray-500">No agents found matching your criteria</p>
              </div>
            ) : (
              filteredAgents?.map((agent) => (
                <div key={agent._id?.$oid} className="p-6 bg-gray-50 rounded-lg shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition-shadow duration-200">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200">
                      <img
                        src={agent?.icon || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s"}
                        alt={agent?.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center text-gray-400"><svg class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path></svg></div>`;
                        }}
                      />
                    </div>
                    <div className="flex-grow min-w-0"> {/* 👈 important: prevent overflow */}
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-md font-bold text-gray-900 line-clamp-2">{_.startCase(agent?.name)}</h3>
                        <TypeBadge
                          type={
                            agent?.is_public
                              ? "Public"
                              : ("Restricted" as "Public" | "Restricted" | "Limited")
                          }
                        />
                      </div>
                      <p className="mt-1 text-[12px] text-gray-500 line-clamp-2 break-words">
                        {agent?.description}
                      </p>
                    </div>

                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{agent?.access?.value && agent.access.value.toUpperCase() !== 'NOT_FOUND' ? agent.access.value.charAt(0).toUpperCase() + agent.access.value.slice(1).toLowerCase() : "Available"}</span>                    </div>
                    <AdminBadge admins={agent?.admins || []} />
                  </div>
                  <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-200">
                    <Link href={`/agent-store/${agent?.slug}`} passHref>
                      <div className="text-blue-600 hover:text-blue-800 text-sm font-medium inline-flex items-center">
                        Read More
                        <svg className={`ml-1 h-4 w-4 transition-transform duration-200`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </div>
                    </Link>
                    <StatusButton
                      status={agent?.is_public ? 'APPROVED' : (Reqloading && Reqloading === agent?.access?.slug ? 'loading' : agent?.access?.value ?? 'available')}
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
            <button onClick={() => setFilterStatus('available')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'available' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Available
            </button>
            {/* <button onClick={() => setFilterStatus('requested')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'requested' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Requested
            </button> */}
            <button onClick={() => setFilterStatus('pending')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'pending' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Requested
            </button>
            <button onClick={() => setFilterStatus('approved')} className={`px-4 py-2 rounded-lg transition-colors duration-200 ${filterStatus === 'approved' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}>
              Approved
            </button>
          </div>
        )}
      </div>
    </div>
  );
}