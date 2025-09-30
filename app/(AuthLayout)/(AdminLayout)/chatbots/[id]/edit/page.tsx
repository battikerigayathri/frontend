import ChatCreate from '@/containers/ChatCreate';
import React from 'react'
type PageProps = {
  params: {
    id: string; // Make sure the spelling is correct
  };
};

function page({params}:PageProps) {
  return (
    <ChatCreate edit={true} id={params?.id}/>
  )
}

export default page