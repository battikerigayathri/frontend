'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { GridItem } from './acertinityComponents/border-animation-card';
import { BiSearch } from 'react-icons/bi';
import Link from 'next/link';
import { set } from 'lodash';

type Agent = {
  id: string;
  name: string;
  slug: string;
  image:string
};

export default function AddAgentPopup({
  isOpen,
  setIsOpen,
  listAgents = [],
  selectedAgents, setSelectedAgents,conversationId,loading
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  listAgents?: Agent[];
  selectedAgents?:Agent[]; setSelectedAgents?:any;conversationId?:any,loading?:boolean
}) {
const [viewType, setViewType] = useState<'tab' | 'card'>('card');
const previousConversationIdRef =  useRef<string | null>(null);
const agentBeforeRef = useRef<Agent[] | null>([]);

//  useEffect(() => {
//     console.log('Selected Agents:', selectedAgents);
//     localStorage.setItem(conversationId, JSON.stringify(selectedAgents));
//   }, [selectedAgents]);

//     useEffect(() => {
//     if (conversationId) {
//       const saved = localStorage.getItem(conversationId);
//       if (saved) {
//         setSelectedAgents(JSON.parse(saved));
//       } else {
//         setSelectedAgents([]);
//       }
//     }
//   }, [conversationId]);

// Load from localStorage when conversationId changes (or on first load)
// Load from localStorage when conversationId changes
const [hydratedConversationId, setHydratedConversationId] = useState<string | null>(null);

// Load selectedAgents on first load of each conversation
useEffect(() => {
  if (conversationId && conversationId !== hydratedConversationId) {
    const saved = localStorage.getItem(conversationId);
    console.log("Hydrating from storage for:", conversationId, saved);
    if (saved) {
      try {
        setSelectedAgents(JSON.parse(saved));
      } catch (e) {
        // console.error("Error parsing agents from storage", e);
        setSelectedAgents([]);
      }
    } else {
      setSelectedAgents([]);
    }
    setHydratedConversationId(conversationId); // Mark this conversation as hydrated
  }
}, [conversationId, hydratedConversationId]);

// Save selectedAgents ONLY after hydration and when they change
useEffect(() => {
  if (conversationId && hydratedConversationId === conversationId) {
    const existing = localStorage.getItem(conversationId);
    const current = JSON.stringify(selectedAgents);

    if (existing !== current) {
      localStorage.setItem(conversationId, current);
      // console.log("Saved to localStorage for:", conversationId, selectedAgents);
    }
  }
}, [selectedAgents, conversationId, hydratedConversationId]);

  const isAgentSelected = (agent: Agent) =>
    selectedAgents?.some((a) => a.id === agent.id);

  const handleAgentToggle = (agent: Agent) => {
    setSelectedAgents((prev:Agent[]) =>
      isAgentSelected(agent)
        ? prev.filter((a) => a.id !== agent.id)
        : [...prev, agent]
    );
  };

  return (
    <>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-black/70 overflow-y-auto overflow-x-hidden">
          <div className="relative p-4 w-full max-w-2xl max-h-full">
            <GridItem
        area="md:[grid-area:3/1/4/13] xl:[grid-area:2/8/3/13]"
        children={<div className="relative bg-white rounded-2xl shadow-sm dark:bg-gray-700">
              {/* Header */}
            <div className="flex flex-row items-center justify-between px-4 py-2 md:px-5 md:py-2  border-b rounded-t border-gray-200 dark:border-gray-600 gap-3">
  <h3 className="text-lg font-semibold text-primary-dark dark:text-white">
    Select Agents
  </h3>

  <div className="flex flex-row gap-2 items-center justify-center">
    
   <div className='flex flex-row gap-1 items-center'>
         <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h7v7H4V6zm9 0h7v7h-7V6zM4 15h7v7H4v-7zm9 0h7v7h-7v-7z" color={viewType == "card"?'#4800B6':"#bcabff"}/>
</svg>


     <label className="inline-flex items-center cursor-pointer">
<input
  type="checkbox"
  checked={viewType === 'tab'}
  onChange={(e) => {
    const newView = e.target.checked ? 'tab' : 'card';
    setViewType(newView);
    // localStorage.setItem('agent-view', newView);
  }}
  className="sr-only peer"
/>

       <div className="relative w-7 h-4 bg-gray-200 peer-focus:outline-none peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-gray-600 peer-checked:bg-[#bcabff]"></div>
     </label>
    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" color={viewType == "tab"?'#4800B6':"#bcabff"}/>
</svg>

   </div>

    <button
      type="button"
      onClick={() => setIsOpen(false)}
      className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white"
    >
      <svg
        className="w-3 h-3"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 14 14"
      >
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
        />
      </svg>
      <span className="sr-only">Close modal</span>
    </button>
  </div>
</div>


              {/* Body */}
              {viewType =="tab" && 
              <div className="px-4 py-2 md:px-5 md:py-2 space-y-2 max-h-60 overflow-y-auto">
                    {loading
      ? [...Array(5)].map((_, idx) => (
          <div
            key={idx}
            className="flex items-center space-x-3 px-3 py-2 rounded-md animate-pulse bg-[#F6F5FF]"
          >
            <div className="w-[35px] h-[35px] rounded-full bg-gray-300 dark:bg-gray-700" />
            <div className="h-4 w-2/3 bg-gray-300 dark:bg-gray-700 rounded" />
          </div>
        ))
      :listAgents.map((agent) => (
                  <label
                    key={agent.id}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-md cursor-pointer transition ${selectedAgents?.find((singleAgent)=>singleAgent?.id == agent?.id) &&"bg-[#ECEBFF] dark:bg-[#B9B9FF]"} hover:bg-[#F6F5FF] dark:hover:bg-[#e3e3fc] dark:text-black`}
                  >
                    <input
                      type="checkbox"
                      checked={isAgentSelected(agent)}
                      onChange={() => handleAgentToggle(agent)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500 hidden "
                    />
                    <div className='flex flex-row gap-3 items-center text-center'>
                      
<div className="relative w-[35px] h-[35px] rounded-full">
  <img
    src={agent.image}
    alt={agent.name}
    className="h-full w-full rounded-full border-2 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
  />
  {selectedAgents?.find((singleAgent)=>singleAgent?.id == agent?.id) && 
  <div className="absolute bottom-0 right-0 bg-green-500 rounded-full p-[2px]">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`h-[10px] w-[10px] text-white transform transition-all duration-300 ease-out ${
        selectedAgents?.find((singleAgent) => singleAgent?.id === agent?.id)
          ? 'opacity-100 scale-100'
          : 'opacity-0 scale-0'
      }`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="3"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  </div>
}
</div>


                  <span className="text-sm text-gray-700 dark:text-white">
                      {agent.name}
                    </span>
                    </div>
                  </label>
                ))}
              </div>}
{/* grid */}
{viewType == "card" && 
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 px-4 py-2 md:px-5 md:py-2  max-h-60 overflow-y-auto">
   {loading
      ? [...Array(6)].map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center text-center px-4 py-4 rounded-lg animate-pulse bg-[#F6F5FF]"
          >
            <div className="w-[45px] h-[45px] rounded-full bg-gray-300 dark:bg-gray-700 mb-2" />
            <div className="h-4 w-2/3 bg-gray-300 dark:bg-gray-700 rounded" />
          </div>
        ))
      :listAgents.map((agent) => {
    const isSelected = selectedAgents?.some((a) => a?.id === agent?.id);
    return (
      <label
        key={agent.id}
        className={`relative flex flex-col items-center text-center px-4 py-4 rounded-lg border border-[#F6F5FF] transition cursor-pointer ${
          isSelected && "bg-[#ECEBFF] dark:bg-[#B9B9FF]"} hover:bg-[#F6F5FF] dark:hover:bg-[#e3e3fc] shadow`}
      >
        {/* Check Icon */}
        {isSelected && (
          <div className="absolute top-2 right-2 bg-green-500 rounded-full p-[3px]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-[12px] w-[12px] text-white transform transition-all duration-300 ease-out"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="3"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}

        {/* Hidden checkbox */}
        <input
          type="checkbox"
          checked={isAgentSelected(agent)}
          onChange={() => handleAgentToggle(agent)}
          className="hidden"
        />

        {/* Avatar */}
        <div className="w-[45px] h-[45px] rounded-full mb-2">
          <img
            src={agent.image}
            alt={agent.name}
            className="w-full h-full rounded-full border-2 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Name */}
        <span className="text-sm text-gray-700 dark:text-white">
          {agent.name}
        </span>
      </label>
    );
  })}
</div>}

{(listAgents?.length<=0 && !loading) && <div className='flex flex-row justify-center text-sm text-gray-600 dark:text-gray-300 pb-2'>No agents found</div>}


              {/* Footer */}
              <div className="flex items-center justify-between px-4 py-2 md:px-5 md:py-2 border-t border-gray-200 rounded-b dark:border-gray-600">
                <div>
{/* 
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  Selected: {selectedAgents.length || 'None'}
                </div> */}
                {/* <Link href="/market-place" className="text-sm text-blue-600 hover:underline">
                  View Market Place
                </Link> */}
                </div>
                
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white bg-primary-dark hover:bg-[#BCABFF] focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-3 py-2 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
                >
                  Done
                </button>
              </div>
            </div>}
      />
          </div>
        </div>
      )}
    </>
  );
}
