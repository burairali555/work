import { useListCertificates } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download } from "lucide-react";

export default function Certificates() {
  const { data: certificates, isLoading } = useListCertificates();

  if (isLoading) return <div className="p-12 text-center">Loading certificates...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">My Certificates</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certificates?.map((cert) => (
          <Card key={cert.id} className="overflow-hidden border-2 border-primary/20">
            <div className="bg-primary/5 p-8 text-center border-b border-primary/10">
              <Award className="w-16 h-16 text-primary mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Certificate of Completion</h3>
              <p className="text-muted-foreground text-sm">Proudly presented to</p>
              <p className="font-semibold text-lg mt-1">{cert.studentName || "Student"}</p>
            </div>
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <p className="text-sm text-muted-foreground mb-1">For successfully completing</p>
                <p className="font-medium text-primary line-clamp-2">{cert.courseTitle}</p>
              </div>
              <div className="flex justify-between items-center text-xs text-muted-foreground mb-6">
                <div>
                  <span className="block font-medium text-foreground">Issued</span>
                  {new Date(cert.issuedAt).toLocaleDateString()}
                </div>
                <div className="text-right">
                  <span className="block font-medium text-foreground">ID</span>
                  {cert.certificateNumber}
                </div>
              </div>
              <Button className="w-full" variant="outline">
                <Download className="w-4 h-4 mr-2" /> Download PDF
              </Button>
            </CardContent>
          </Card>
        ))}
        
        {(!certificates || certificates.length === 0) && (
          <div className="col-span-full py-16 text-center border border-dashed rounded-xl bg-card">
            <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">No certificates yet</h3>
            <p className="text-muted-foreground">Complete courses to earn your certificates.</p>
          </div>
        )}
      </div>
    </div>
  );
}
