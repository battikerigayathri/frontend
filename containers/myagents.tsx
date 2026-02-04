"use client"
import React, { useEffect, useState } from 'react';
import { Search, Filter, User, Clock, Shield, Lock, Info, ArrowLeft, ChevronDownIcon } from 'lucide-react';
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

const AdminBadge = ({ admins }: { admins: any[] }) => {
    const adminCount = admins?.length || 0;
    const adminNames = admins?.map(admin => admin.name) || [];
    const firstName = adminNames[0];
    const remainingCount = adminCount > 1 ? `+${adminCount - 1} ` : '';

    return (
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-gray-700 group relative cursor-pointer ${adminCount === 0 ? 'hidden' : ''}`}>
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
                <div className="absolute hidden group-hover:block top-6 -right-1 z-10 w-max max-w-[200px] transform rounded-md  p-2 text-xs text-white shadow-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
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
export default function MyAgentsContainer() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'All' | 'Public' | 'Restricted' | 'Limited'>('All');
    const [filterStatus, setFilterStatus] = useState<'all' | 'available' | 'requested' | 'pending' | 'approved'>('all');
    const [agents, setAgents] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [Reqloading, setReqLoading] = useState<string | null>(null);
    const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);

    const toggleExpand = (id: string) => {
        setExpandedAgentId(prev => (prev === id ? null : id));
    };

    const handleStatusAction = async (accessSlug: any) => {
        console.log(`Action triggered for access slug: ${accessSlug}`);

        try {
            // setLoading(true);
            setReqLoading(accessSlug);
            const userId = await getCookie("userId");
            const teamsUserId = localStorage.getItem("userId");
            if (userId && userId == "undefined" && !teamsUserId) {
                router.replace("/");
            }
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
        const agentStatus = agent?.is_public
            ? "approved"
            : agent?.access?.value?.toLowerCase();

        if (agentStatus !== "approved") return false;

        const matchesSearch =
            agent?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            agent?.description?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesType =
            filterType === 'All' ||
            (agent?.is_public ? "Public" : "Restricted") === filterType;

        return matchesSearch && matchesType;
    });


    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const userId = await getCookie("userId");
                const teamsUserId = localStorage.getItem("userId");
                const response = await serverFetch(
                    `/get-marketplace-agents/ASSISTANT/${userId && userId != "undefined" ? userId : teamsUserId}`,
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
        return <div className="flex flex-col items-center justify-center min-h-screen bg-white dark:bg-[#0B0B14]">
            <img
                src="/assets/VGen Logo.gif"
                alt="VGen AI Logo Animation"
                className="w-32 h-32 object-contain mb-6"
            />

            <p className="text-lg text-gray-700 dark:text-white font-medium text-center px-4">
                Smart agents on the way...
            </p>
        </div>
    }

    return (
        <div className="min-h-screen font-sans">
            <div className="">
                <div className="px-4 sm:px-6 lg:px-8 pb-6 sm:py-6">
                    <div className="flex items-center gap-3 mt-5 sm:mt-0">
                        <h1 className="text-xl font-normal text-[#4C2899] sm:text-2xl md:text-3xl dark:text-[#AFAFAF]">
                            My Assistant
                        </h1>
                    </div>

                </div>
            </div>
            <div className="px-4 sm:px-6 lg:px-8">

                {/* Search & Filter Bar */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-white" />
                        <input
                            type="text"
                            placeholder="Search assistants..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-[#313131] dark:focus:ring-[#313131] dark:placeholder:text-white dark:text-white dark:bg-[#373838]"
                        />
                    </div>

                    {/* Filter */}
                    <div className="relative w-full sm:w-48">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-white" />
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value as any)}
                            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-[#313131] dark:bg-[#373838] dark:text-white"
                        >
                            <option value="All">All Assistants</option>
                            <option value="Public">Public</option>
                            <option value="Restricted">Restricted</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                    {filteredAgents?.length === 0 ? (
                        <div className="col-span-full text-center py-16">
                            <Search className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                            <p className="text-md text-gray-500">
                                No assistants found matching your criteria
                            </p>
                        </div>
                    ) : (
                        filteredAgents.map((agent) => (
                            <div
                                key={agent._id?.$oid}
                                className="flex flex-col rounded-2xl border border-gray-200 bg-[#FFFFFF] dark:bg-[#373838] dark:border-[#313131] p-6 transition-shadow hover:shadow-md"
                            >
                                {/* Header: Icon + Title */}
                                <div className="flex items-start gap-4 mb-3">
                                    <div >
                                        <img
                                            src={
                                                agent?.icon ||
                                                "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s"
                                            }
                                            alt={agent?.name}
                                            className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
                                        />
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-base font-semibold text-gray-900 dark:text-[#AFAFAF]">
                                            {_.startCase(agent?.name)}
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-white">
                                            {agent?.slug}
                                        </p>
                                    </div>
                                </div>

                                {/* Description */}
                                <p
                                    className={`mt-2 text-sm text-gray-600 dark:text-white transition-all duration-300 ${expandedAgentId === agent._id?.$oid
                                        ? "line-clamp-none"
                                        : "line-clamp-3"
                                        }`}
                                >
                                    {agent?.description}
                                </p>


                                {/* Admin */}
                                {agent?.description?.length > 100 && (
                                    <button
                                        onClick={() => toggleExpand(agent._id?.$oid)}
                                        className="mt-3 flex items-center gap-1 text-sm font-medium text-indigo-600 hover:opacity-80 dark:hover:opacity-100 dark:text-gray-300 dark:hover:text-gray-200 cursor-pointer"
                                    >
                                        {expandedAgentId === agent._id?.$oid ? "Read Less" : "Read More"}

                                        <ChevronDownIcon
                                            className={`h-4 w-4 transition-transform duration-200 ${expandedAgentId === agent._id?.$oid ? "rotate-180" : ""
                                                }`}
                                        />
                                    </button>
                                )}

                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
