import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Building2, Save } from "lucide-react"
import { adminService, type Organization as OrgType } from "@/api/services/admin.service"
import { toast } from "react-hot-toast"
import { motion } from "framer-motion"

export default function Organization() {
  const [org, setOrg] = useState<OrgType>({
    id: "",
    orgId: "",
    organizationName: "",
    adminId: "",
    name: "",
    email: "",
    departments: [],
    createdAt: "",
    updatedAt: "",
  })


  useEffect(() => {
    adminService.getOrg().then((data) => {
      if (data) {
        setOrg({
          ...data,
          organizationName: data.organizationName || data.name || "Meeting Minds",
          name: data.name || data.organizationName || "Meeting Minds",
        })
      }
    }).catch(() => {
      // If none found, we'll keep the default state for the first save
    })
  }, [])

  const handleSaveOrg = () => {
    const updatedOrg: Partial<OrgType> = {
      orgId: org.orgId?.trim() || "",
      organizationName: org.organizationName?.trim() || "",
      name: org.organizationName?.trim() || "",
      adminId: org.adminId?.trim() || "",
      email: org.email?.trim() || "",
    }

    adminService.updateOrg(updatedOrg).then((updated) => {
      setOrg(updated)
      toast.success("Organization saved successfully")
    }).catch((error) => {
      toast.error(error.response?.data?.message || error.message || "Failed to update organization");
      console.error("Error updating organization:", error);
    })
  }



  const { user } = useAuth()

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-wide uppercase text-primary mb-1">Organization</h2>
        <p className="text-muted-foreground">Manage organization details and administrative configuration.</p>
      </div>

      <div className="rounded-2xl border overflow-hidden shadow-sm bg-card/30">
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Building2 className="size-5 text-primary" />
            Core Configuration
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Define your organization's identity and administrative identifiers.</p>
        </div>
        
        <div className="p-6 space-y-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-3">
              <Label htmlFor="org-id" className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-1">Organization ID</Label>
              <Input
                id="org-id"
                placeholder="org-001"
                value={org.orgId || ""}
                onChange={(e) => setOrg({ ...org, orgId: e.target.value, id: e.target.value })}
                className="rounded-xl border-2 px-4 focus-visible:ring-primary/20 h-11"
              />
              <p className="text-[10px] text-muted-foreground italic ml-1 opacity-70">Internal system identifier (orgId).</p>
            </div>
            <div className="space-y-3">
              <Label htmlFor="admin-id" className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-1">Admin User ID</Label>
              <Input
                id="admin-id"
                placeholder="user-admin-001"
                value={org.adminId || ""}
                onChange={(e) => setOrg({ ...org, adminId: e.target.value })}
                className="rounded-xl border-2 px-4 focus-visible:ring-primary/20 h-11"
              />
              <p className="text-[10px] text-muted-foreground italic ml-1 opacity-70">Primary administrative owner ID.</p>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="org-name" className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-1">Organization display name</Label>
            <Input
              id="org-name"
              placeholder="Acme Inc."
              value={org.organizationName || ""}
              onChange={(e) => setOrg({ ...org, organizationName: e.target.value, name: e.target.value })}
              className="rounded-xl border-2 px-4 focus-visible:ring-primary/20 text-lg font-bold h-12"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="org-email" className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-1">Organization contact email</Label>
            <Input
              id="org-email"
              type="email"
              placeholder="admin@company.com"
              value={org.email || ""}
              onChange={(e) => setOrg({ ...org, email: e.target.value })}
              className="rounded-xl border-2 px-4 focus-visible:ring-primary/20 h-11"
            />
          </div>

          <div className="pt-8 flex justify-end border-t border-border/40">
            <Button onClick={handleSaveOrg} className="rounded-xl shadow-xl shadow-primary/20 px-10 h-11">
              <Save className="size-4 mr-2" />
              Save changes
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
