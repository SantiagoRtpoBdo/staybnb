"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Loader2, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UploadDropzone } from "@/lib/uploadthing";

interface PropertyImage {
  id: string;
  url: string;
  altText: string | null;
  order: number;
}

interface ImageManagerProps {
  propertyId: string;
  initialImages: PropertyImage[];
}

export function ImageManager({ propertyId, initialImages }: ImageManagerProps) {
  const router = useRouter();
  const [images, setImages] = useState<PropertyImage[]>(initialImages);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleUploadComplete = async (res: { url: string; name: string }[]) => {
    try {
      const response = await fetch(`/api/properties/${propertyId}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: res.map((file, index) => ({
            url: file.url,
            altText: file.name,
            order: images.length + index,
          })),
        }),
      });

      if (!response.ok) {
        toast.error("Failed to save images");
        return;
      }

      const data = await response.json();
      setImages((prev) => [...prev, ...data.images]);
      toast.success(`${res.length} image(s) uploaded successfully`);
      router.refresh();
    } catch {
      toast.error("Failed to upload images");
    }
  };

  const handleDelete = async (imageId: string) => {
    setIsDeleting(imageId);
    try {
      const res = await fetch(
        `/api/properties/${propertyId}/images/${imageId}`,
        { method: "DELETE" },
      );

      if (!res.ok) {
        toast.error("Failed to delete image");
        return;
      }

      setImages((prev) => prev.filter((img) => img.id !== imageId));
      toast.success("Image deleted");
      router.refresh();
    } catch {
      toast.error("Failed to delete image");
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Property Images</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Images */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {images
              .sort((a, b) => a.order - b.order)
              .map((image) => (
                <div
                  key={image.id}
                  className="group relative aspect-[4/3] overflow-hidden rounded-lg border"
                >
                  <Image
                    src={image.url}
                    alt={image.altText || "Property image"}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 flex items-start justify-between bg-black/0 p-2 opacity-0 transition group-hover:bg-black/20 group-hover:opacity-100">
                    <div className="cursor-grab text-white">
                      <GripVertical className="h-5 w-5" />
                    </div>
                    <Button
                      variant="destructive"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleDelete(image.id)}
                      disabled={isDeleting === image.id}
                    >
                      {isDeleting === image.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                  {image.order === 0 && (
                    <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-0.5 text-xs font-medium text-white">
                      Cover
                    </span>
                  )}
                </div>
              ))}
          </div>
        )}

        {/* Upload Zone */}
        <UploadDropzone
          endpoint="propertyImage"
          onClientUploadComplete={handleUploadComplete}
          onUploadError={(error: Error) => {
            toast.error(`Upload failed: ${error.message}`);
          }}
          appearance={{
            container:
              "border-2 border-dashed border-muted-foreground/25 rounded-xl p-8 cursor-pointer hover:border-primary/50 transition ut-uploading:cursor-not-allowed",
            label: "text-primary font-medium",
            allowedContent: "text-xs text-muted-foreground",
            button:
              "bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium ut-uploading:bg-primary/70",
          }}
        />
      </CardContent>
    </Card>
  );
}
