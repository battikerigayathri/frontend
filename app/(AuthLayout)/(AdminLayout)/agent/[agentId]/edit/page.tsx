import AgentCreate from '@/containers/AgentCreate'
import React from 'react'
type PageProps = {
  params: Promise<{
    agentId: string; // Make sure the spelling is correct
  }>;
};

async function page({params}:PageProps) {
  const paramsData = await params;
  return (
    <AgentCreate edit={true} id={paramsData?.agentId}/>
  )
}

export default page