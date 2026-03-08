"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LayoutDashboard,
  Hospital as HospitalIcon,
  Stethoscope,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Database,
  Search,
  Loader2,
  ArrowUpRight,
  ChevronRight,
  Star,
  Layers,
  Link as LinkIcon,
  Building2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useFetch } from "@/hooks/use-api-fetch";

type AdminTab = "overview" | "hospitals" | "categories" | "mappings" | "unresolved";

interface Hospital {
  id: string;
  name: string;
  phoneNumber: string;
  location: string;
  overallRating: number;
  simulatedWaitTimeMinutes: number;
  isMajorCenter: boolean;
  googleMapsUrl: string;
}

interface Category {
  id: string;
  name: string;
  parentId: string | null;
  showOnHomepage: boolean;
  clickCount: number;
}

interface Performance {
  id: string;
  hospitalId: string;
  categoryId: string;
  score: number;
  reasoning: string;
}

interface Keyword {
  id: string;
  term: string;
  categoryId: string;
}

interface UnresolvedSearch {
  id: string;
  queryText: string;
  timestamp: string;
  count: number;
}

interface HospitalLink {
  hospitalId: string;
  score: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Dialogs
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessOpen, setIsProcessOpen] = useState(false);
  const [isPromoteOpen, setIsPromoteOpen] = useState(false);
  const [selectedUnresolved, setSelectedUnresolved] = useState<UnresolvedSearch | null>(null);

  // Fetch data
  const authHeader = useMemo(() =>
    adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    [adminToken]
  );

  const [hospitalsData, setHospitalsData] = useState<Hospital[] | null>(null);
  const [categoriesData, setCategoriesData] = useState<Category[] | null>(null);
  const [performancesData, setPerformancesData] = useState<Performance[] | null>(null);
  const [keywordsData, setKeywordsData] = useState<Keyword[] | null>(null);
  const [unresolvedData, setUnresolvedData] = useState<UnresolvedSearch[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAll = useCallback(async (token: string) => {
    const headers = { Authorization: `Bearer ${token}` };
    setIsLoading(true);
    try {
      const [hosp, cats, perfs, kws, unres] = await Promise.all([
        fetch("/api/admin/hospitals", { headers }).then(r => r.json()),
        fetch("/api/admin/categories", { headers }).then(r => r.json()),
        fetch("/api/admin/performances", { headers }).then(r => r.json()),
        fetch("/api/admin/condition-keywords", { headers }).then(r => r.json()),
        fetch("/api/admin/unresolved-searches", { headers }).then(r => r.json()),
      ]);
      setHospitalsData(hosp);
      setCategoriesData(cats);
      setPerformancesData(perfs);
      setKeywordsData(kws);
      setUnresolvedData(unres);
    } catch {
      toast({ variant: "destructive", title: "Failed to load data" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const token = typeof window !== "undefined" ? sessionStorage.getItem("admin_token") : null;
    if (!token) {
      router.push("/admin");
      return;
    }
    setAdminToken(token);
    fetchAll(token);
  }, [router, fetchAll]);

  // Search filters
  const [hospitalSearch, setHospitalSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [mappingSearch, setMappingSearch] = useState("");

  // New hospital form
  const [newHospital, setNewHospital] = useState({
    name: "",
    phoneNumber: "",
    location: "",
    overallRating: 3.5,
    simulatedWaitTimeMinutes: 30,
    isMajorCenter: false,
    googleMapsUrl: ""
  });

  const [processData, setProcessData] = useState({ categoryId: "" });

  const [promoteData, setPromoteData] = useState({
    id: "",
    name: "",
    parentId: "",
    hospitalLinks: [] as HospitalLink[],
    showOnHomepage: false
  });

  const handleLogout = () => {
    sessionStorage.removeItem("admin_token");
    router.push("/");
    router.refresh();
  };

  const adminFetch = useCallback(
    (url: string, options?: RequestInit) => {
      const token = sessionStorage.getItem("admin_token");
      const res = fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(options?.headers as Record<string, string>),
        },
      });
      res.then(async r => {
        if (r.status === 401) {
          sessionStorage.removeItem("admin_token");
          router.push("/admin");
        }
      });
      return res;
    },
    [router]
  );

  const handleDeleteHospital = async (id: string) => {
    await adminFetch(`/api/admin/hospitals/${id}`, { method: "DELETE" });
    setHospitalsData(prev => prev?.filter(h => h.id !== id) ?? null);
    toast({ title: "Deleted", description: "Hospital record removed." });
  };

  const handleDeleteCategory = async (id: string) => {
    await adminFetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    setCategoriesData(prev => prev?.filter(c => c.id !== id) ?? null);
    toast({ title: "Deleted", description: "Category removed." });
  };

  const handleDeleteMapping = async (id: string) => {
    await adminFetch(`/api/admin/condition-keywords/${id}`, { method: "DELETE" });
    setKeywordsData(prev => prev?.filter(k => k.id !== id) ?? null);
    toast({ title: "Deleted", description: "Search mapping removed." });
  };

  const handleDeleteUnresolved = async (id: string) => {
    await adminFetch(`/api/admin/unresolved-searches/${id}`, { method: "DELETE" });
    setUnresolvedData(prev => prev?.filter(u => u.id !== id) ?? null);
  };

  const handleProcessUnresolved = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnresolved || !processData.categoryId) return;

    await adminFetch("/api/admin/condition-keywords", {
      method: "POST",
      body: JSON.stringify({ term: selectedUnresolved.queryText, categoryId: processData.categoryId }),
    });
    await handleDeleteUnresolved(selectedUnresolved.id);
    setIsProcessOpen(false);
    toast({ title: "Resolved", description: `"${selectedUnresolved.queryText}" is now mapped to a category.` });
    if (adminToken) fetchAll(adminToken);
  };

  const toggleHospitalLink = (hospitalId: string) => {
    setPromoteData(prev => {
      const exists = prev.hospitalLinks.find(l => l.hospitalId === hospitalId);
      if (exists) {
        return { ...prev, hospitalLinks: prev.hospitalLinks.filter(l => l.hospitalId !== hospitalId) };
      } else {
        return { ...prev, hospitalLinks: [...prev.hospitalLinks, { hospitalId, score: 66 }] };
      }
    });
  };

  const updateHospitalLink = (hospitalId: string, updates: Partial<HospitalLink>) => {
    setPromoteData(prev => ({
      ...prev,
      hospitalLinks: prev.hospitalLinks.map(l => l.hospitalId === hospitalId ? { ...l, ...updates } : l)
    }));
  };

  const handlePromoteToCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteData.name) return;

    const catId = promoteData.id || promoteData.name.toLowerCase().replace(/\s+/g, "-");

    await adminFetch("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify({
        id: catId,
        name: promoteData.name,
        parentId: promoteData.parentId || null,
        showOnHomepage: promoteData.showOnHomepage,
        clickCount: 0,
      }),
    });

    if (selectedUnresolved) {
      await adminFetch("/api/admin/condition-keywords", {
        method: "POST",
        body: JSON.stringify({ term: selectedUnresolved.queryText, categoryId: catId }),
      });
      await handleDeleteUnresolved(selectedUnresolved.id);
    }

    await Promise.all(promoteData.hospitalLinks.map(link => {
      const reasoning = link.score >= 100
        ? "Specialist tertiary center."
        : link.score >= 66
          ? "Advanced specialized unit."
          : "General clinical support.";
      return adminFetch("/api/admin/performances", {
        method: "POST",
        body: JSON.stringify({ hospitalId: link.hospitalId, categoryId: catId, score: link.score, reasoning }),
      });
    }));

    setIsPromoteOpen(false);
    toast({ title: "Saved", description: `"${promoteData.name}" has been updated.` });
    setPromoteData({ id: "", name: "", parentId: "", hospitalLinks: [], showOnHomepage: false });
    setSelectedUnresolved(null);
    if (adminToken) fetchAll(adminToken);
  };

  const handleAddHospital = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHospital.name || !newHospital.location) {
      toast({ variant: "destructive", title: "Missing Information", description: "Please provide both the name and location." });
      return;
    }

    const res = await adminFetch("/api/admin/hospitals", {
      method: "POST",
      body: JSON.stringify(newHospital),
    });
    const created = await res.json();
    setHospitalsData(prev => [...(prev ?? []), created]);
    setIsDialogOpen(false);
    setNewHospital({ name: "", phoneNumber: "", location: "", overallRating: 3.5, simulatedWaitTimeMinutes: 30, isMajorCenter: false, googleMapsUrl: "" });
    toast({ title: "Success", description: "Hospital added and indexed." });
  };

  const filteredHospitals = useMemo(() => (hospitalsData || []).filter(h => h.name.toLowerCase().includes(hospitalSearch.toLowerCase())), [hospitalsData, hospitalSearch]);
  const filteredCategories = useMemo(() => (categoriesData || []).filter(c => c.name.toLowerCase().includes(categorySearch.toLowerCase())), [categoriesData, categorySearch]);
  const filteredMappings = useMemo(() => (keywordsData || []).filter(m => m.term.toLowerCase().includes(mappingSearch.toLowerCase())), [keywordsData, mappingSearch]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-screen bg-muted/20">
      <aside className="w-full md:w-64 bg-white border-r p-6 flex flex-col gap-8 shrink-0">
        <div className="flex items-center gap-2 text-primary font-black text-xl font-headline">
          <Database className="h-6 w-6" />CMS PORTAL
        </div>
        <nav className="flex flex-col gap-2">
          <Button
            variant={activeTab === "overview" ? "secondary" : "ghost"}
            className={cn("justify-start gap-3", activeTab === "overview" && "bg-primary/10 text-primary")}
            onClick={() => setActiveTab("overview")}
          >
            <LayoutDashboard className="h-4 w-4" /> Overview
          </Button>

          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-4 mb-1 px-3">Core Entities</div>
          <Button
            variant={activeTab === "hospitals" ? "secondary" : "ghost"}
            className={cn("justify-start gap-3", activeTab === "hospitals" && "bg-primary/10 text-primary")}
            onClick={() => setActiveTab("hospitals")}
          >
            <HospitalIcon className="h-4 w-4" /> Hospitals
          </Button>
          <Button
            variant={activeTab === "categories" ? "secondary" : "ghost"}
            className={cn("justify-start gap-3", activeTab === "categories" && "bg-primary/10 text-primary")}
            onClick={() => setActiveTab("categories")}
          >
            <Layers className="h-4 w-4" /> Specialties
          </Button>
          <Button
            variant={activeTab === "mappings" ? "secondary" : "ghost"}
            className={cn("justify-start gap-3", activeTab === "mappings" && "bg-primary/10 text-primary")}
            onClick={() => setActiveTab("mappings")}
          >
            <LinkIcon className="h-4 w-4" /> Conditions
          </Button>

          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-4 mb-1 px-3">Feedback Loop</div>
          <Button
            variant={activeTab === "unresolved" ? "secondary" : "ghost"}
            className={cn("justify-start gap-3", activeTab === "unresolved" && "bg-primary/10 text-primary")}
            onClick={() => setActiveTab("unresolved")}
          >
            <Stethoscope className="h-4 w-4" /> Unresolved
            {unresolvedData && unresolvedData.length > 0 && (
              <Badge variant="destructive" className="ml-auto px-1.5 h-5 min-w-[20px] justify-center">
                {unresolvedData.length}
              </Badge>
            )}
          </Button>
        </nav>
        <div className="mt-auto pt-8">
          <Button variant="outline" className="w-full gap-2 text-destructive" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card><CardHeader><CardTitle className="text-xs font-bold uppercase">Hospitals</CardTitle></CardHeader><CardContent><div className="text-4xl font-black">{hospitalsData?.length || 0}</div></CardContent></Card>
              <Card><CardHeader><CardTitle className="text-xs font-bold uppercase">Specialties</CardTitle></CardHeader><CardContent><div className="text-4xl font-black">{categoriesData?.length || 0}</div></CardContent></Card>
              <Card><CardHeader><CardTitle className="text-xs font-bold uppercase">Condition Mappings</CardTitle></CardHeader><CardContent><div className="text-4xl font-black">{keywordsData?.length || 0}</div></CardContent></Card>
              <Card><CardHeader><CardTitle className="text-xs font-bold uppercase">Unresolved</CardTitle></CardHeader><CardContent><div className="text-4xl font-black text-destructive">{unresolvedData?.length || 0}</div></CardContent></Card>
            </div>
          </div>
        )}

        {activeTab === "hospitals" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold font-headline">Hospitals</h1>
              <Button onClick={() => setIsDialogOpen(true)} className="gap-2"><Plus className="h-4 w-4" /> New Hospital</Button>
            </div>
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Filter hospitals..." className="pl-9" value={hospitalSearch} onChange={e => setHospitalSearch(e.target.value)} />
            </div>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Wait Time</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHospitals.map(h => (
                    <TableRow key={h.id}>
                      <TableCell className="font-bold">{h.name}</TableCell>
                      <TableCell>{h.location}</TableCell>
                      <TableCell>{h.simulatedWaitTimeMinutes}m</TableCell>
                      <TableCell className="text-right flex justify-end gap-2">
                        <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteHospital(h.id)}><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}

        {activeTab === "categories" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold font-headline">Treatment Categories</h1>
              <Button onClick={() => {
                setSelectedUnresolved(null);
                setPromoteData({ id: "", name: "", parentId: "", hospitalLinks: [], showOnHomepage: false });
                setIsPromoteOpen(true);
              }} className="gap-2">
                <Plus className="h-4 w-4" /> New Specialty
              </Button>
            </div>
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Filter categories..." className="pl-9" value={categorySearch} onChange={e => setCategorySearch(e.target.value)} />
            </div>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Engagement</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCategories.map(c => (
                    <TableRow key={c.id}>
                      <TableCell className="font-bold">{c.name}</TableCell>
                      <TableCell>
                        <Badge variant={c.parentId ? "outline" : "secondary"}>
                          {c.parentId ? "Sub-Specialty" : "Broad Specialty"}
                        </Badge>
                      </TableCell>
                      <TableCell>{c.clickCount || 0} clicks</TableCell>
                      <TableCell className="text-right flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const existingLinks = (performancesData || [])
                              .filter(p => p.categoryId === c.id)
                              .map(p => ({ hospitalId: p.hospitalId, score: p.score }));
                            setPromoteData({
                              id: c.id,
                              name: c.name,
                              parentId: c.parentId || "",
                              showOnHomepage: !!c.showOnHomepage,
                              hospitalLinks: existingLinks
                            });
                            setSelectedUnresolved(null);
                            setIsPromoteOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteCategory(c.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}

        {activeTab === "mappings" && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Search Mappings (Conditions)</h1>
            <p className="text-sm text-muted-foreground">These terms map users to specific Treatment Categories.</p>
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Filter mappings..." className="pl-9" value={mappingSearch} onChange={e => setMappingSearch(e.target.value)} />
            </div>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Search Term</TableHead>
                    <TableHead>Maps To</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMappings.map(m => {
                    const cat = categoriesData?.find(c => c.id === m.categoryId);
                    return (
                      <TableRow key={m.id}>
                        <TableCell className="font-bold">&quot;{m.term}&quot;</TableCell>
                        <TableCell>{cat?.name || m.categoryId}</TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteMapping(m.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}

        {activeTab === "unresolved" && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Unresolved Entries</h1>
            <p className="text-sm text-muted-foreground">User search terms that did not match any current mappings.</p>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Search Term</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {unresolvedData?.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-bold">{u.queryText}</TableCell>
                      <TableCell className="text-right flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={() => { setSelectedUnresolved(u); setIsProcessOpen(true); }}>
                          <ChevronRight className="h-4 w-4" /> Map to Category
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => {
                          setSelectedUnresolved(u);
                          setPromoteData({ id: "", name: u.queryText, parentId: "", hospitalLinks: [], showOnHomepage: false });
                          setIsPromoteOpen(true);
                        }}>
                          <ArrowUpRight className="h-4 w-4" /> Promote to Specialty
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}
      </main>

      <Dialog open={isProcessOpen} onOpenChange={setIsProcessOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Map Search Term</DialogTitle></DialogHeader>
          <form onSubmit={handleProcessUnresolved} className="space-y-4">
            <div className="p-3 bg-muted rounded-lg text-center font-bold">&quot;{selectedUnresolved?.queryText}&quot;</div>
            <div className="space-y-2">
              <Label>Target Specialty</Label>
              <Select onValueChange={(val) => setProcessData({ ...processData, categoryId: val })}>
                <SelectTrigger><SelectValue placeholder="Choose target" /></SelectTrigger>
                <SelectContent>
                  {categoriesData?.map(c => (<SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter><Button type="submit">Confirm Mapping</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isPromoteOpen} onOpenChange={setIsPromoteOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-xl">{promoteData.id ? "Edit Specialty" : "Clinical Specialty Management"}</DialogTitle>
          </DialogHeader>

          <ScrollArea className="flex-1 px-6 py-6">
            <form onSubmit={handlePromoteToCategory} id="promote-form" className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Specialty Name</Label>
                  <Input required value={promoteData.name} onChange={e => setPromoteData({ ...promoteData, name: e.target.value })} placeholder="e.g., Hand Surgery" />
                </div>
                <div className="space-y-2">
                  <Label>Parent Category</Label>
                  <Select value={promoteData.parentId || "none"} onValueChange={(val) => setPromoteData({ ...promoteData, parentId: val === "none" ? "" : val })}>
                    <SelectTrigger><SelectValue placeholder="Select Parent" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None (Top Level)</SelectItem>
                      {categoriesData?.filter(c => !c.parentId && c.id !== promoteData.id).map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch checked={promoteData.showOnHomepage} onCheckedChange={val => setPromoteData({ ...promoteData, showOnHomepage: val })} />
                  <Label>Show on Homepage</Label>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <div className="flex items-center gap-2 text-primary font-bold">
                  <Building2 className="h-5 w-5" />
                  Hospital Suitability Matrix
                </div>

                <div className="space-y-4">
                  {hospitalsData?.map(hospital => {
                    const link = promoteData.hospitalLinks.find(l => l.hospitalId === hospital.id);
                    const isChecked = !!link;

                    return (
                      <div key={hospital.id} className={cn(
                        "p-4 rounded-xl border transition-all flex items-center justify-between",
                        isChecked ? "bg-primary/5 border-primary/20 shadow-sm" : "bg-white border-border/50 opacity-60 grayscale hover:grayscale-0 hover:opacity-100"
                      )}>
                        <div className="flex items-center gap-3">
                          <Checkbox
                            id={`hosp-${hospital.id}`}
                            checked={isChecked}
                            onCheckedChange={() => toggleHospitalLink(hospital.id)}
                          />
                          <Label htmlFor={`hosp-${hospital.id}`} className="font-bold text-base cursor-pointer">
                            {hospital.name}
                          </Label>
                        </div>

                        {isChecked && link && (
                          <div className="flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-200">
                            {[33, 66, 100].map((level) => {
                              const isActive = link.score >= level;
                              return (
                                <button
                                  key={level}
                                  type="button"
                                  onClick={() => updateHospitalLink(hospital.id, { score: level })}
                                  className={cn(
                                    "p-2 rounded-lg transition-colors border-2",
                                    isActive ? "border-primary bg-primary/10 text-primary" : "border-transparent text-muted-foreground hover:bg-muted"
                                  )}
                                >
                                  <Star className={cn("h-5 w-5", isActive && "fill-current")} />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </form>
          </ScrollArea>

          <div className="px-6 py-4 border-t bg-muted/30 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsPromoteOpen(false)}>Cancel</Button>
            <Button type="submit" form="promote-form" className="px-8 font-bold">Save & Index Category</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Add Hospital</DialogTitle></DialogHeader>
          <form onSubmit={handleAddHospital} className="space-y-4">
            <div className="space-y-2">
              <Label>Facility Name</Label>
              <Input required value={newHospital.name} onChange={e => setNewHospital({ ...newHospital, name: e.target.value })} placeholder="e.g., RPA Hospital" />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input required value={newHospital.location} onChange={e => setNewHospital({ ...newHospital, location: e.target.value })} placeholder="Full address" />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input value={newHospital.phoneNumber} onChange={e => setNewHospital({ ...newHospital, phoneNumber: e.target.value })} placeholder="Contact phone" />
            </div>
            <div className="space-y-2">
              <Label>Wait Time (min)</Label>
              <Input type="number" value={newHospital.simulatedWaitTimeMinutes} onChange={e => setNewHospital({ ...newHospital, simulatedWaitTimeMinutes: parseInt(e.target.value) })} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={newHospital.isMajorCenter} onCheckedChange={val => setNewHospital({ ...newHospital, isMajorCenter: val })} />
              <Label>Is Major Tertiary Center</Label>
            </div>
            <DialogFooter><Button type="submit" className="w-full">Create Facility</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
