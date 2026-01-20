import SkillCreate from '@/containers/SkillCreate'
import React from 'react'

interface PageProps {
  params: Promise<{ skillId: string }>;
}

async function page(props: PageProps) {
  const { skillId } = await props.params;
  return (
    <SkillCreate edit={true} id={skillId} />
  );
}

export default page