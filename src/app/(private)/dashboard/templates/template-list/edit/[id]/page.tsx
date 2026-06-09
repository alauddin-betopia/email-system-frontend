"use client";
import { useParams } from "next/navigation";
import EmailTemplateForm from "../../../EmailTemplateForm";
import ErrorBoundary from "@/components/guards/ErrorBoundary";

export default function EditPage() {
    const params = useParams();
    return (
        <ErrorBoundary>
            <EmailTemplateForm id={params.id as string} />
        </ErrorBoundary>
    );
}