import { SkeletonList } from "@/components/Loader";

interface LoadingComponentProps {
    count?: number;
}

export default function LoadingComponent({ count = 8 }: LoadingComponentProps) {
    return (
        <div className="p-6">
            <SkeletonList count={count} />
        </div>
    );
}
