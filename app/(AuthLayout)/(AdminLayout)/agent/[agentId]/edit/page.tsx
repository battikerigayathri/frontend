import AgentCreate from '@/containers/AgentCreate'
import React from 'react'
type PageProps = {
  params: {
    agentId: string; // Make sure the spelling is correct
  };
};

function page({params}:PageProps) {
  return (
    <AgentCreate edit={true} id={params?.agentId}/>
  )
}

export default page