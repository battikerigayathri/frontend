import SkillCreate from '@/containers/SkillCreate'
import React from 'react'
type PageProps = {
  params: {
    skillId: string; // Make sure the spelling is correct
  };
};
function page({params}:PageProps) {
  return (
    <SkillCreate edit={true} id={params?.skillId}/>
  )
}

export default page