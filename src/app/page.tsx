"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Idea {
  id: number;
  platform: "Instagram" | "TikTok";
  title: string;
  description: string;
  format: string;
  caption: string;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "Instagram" | "TikTok">("all");
  const [step, setStep] = useState<"input" | "results">("input");
  const [view, setView] = useState<"table" | "cards">("table");

  const handleSubmit = async () => {
    if (!url.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      setIdeas(data.ideas);
      setStep("results");
    } catch {
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const filteredIdeas =
    filter === "all" ? ideas : ideas.filter((i) => i.platform === filter);

  if (step === "input") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <Card className="w-full max-w-lg mx-4">
          <CardHeader>
            <CardTitle className="text-2xl">Content Idea Generator</CardTitle>
            <p className="text-sm text-muted-foreground">
              Paste a YouTube URL to generate Instagram & TikTok content ideas
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="https://www.youtube.com/watch?v=..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              disabled={loading}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button
              onClick={handleSubmit}
              disabled={loading || !url.trim()}
              className="w-full"
            >
              {loading
                ? "Fetching transcript & generating ideas..."
                : "Generate Ideas"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Content Ideas</h1>
            <p className="text-sm text-muted-foreground truncate max-w-md">
              {url}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* View toggle */}
            <div className="flex rounded-md border">
              <Button
                variant={view === "table" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("table")}
                className="rounded-r-none"
              >
                Table
              </Button>
              <Button
                variant={view === "cards" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("cards")}
                className="rounded-l-none"
              >
                Cards
              </Button>
            </div>
            <Select
              value={filter}
              onValueChange={(v) =>
                setFilter(v as "all" | "Instagram" | "TikTok")
              }
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Filter platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="Instagram">Instagram</SelectItem>
                <SelectItem value="TikTok">TikTok</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setStep("input");
                setIdeas([]);
                setUrl("");
                setFilter("all");
              }}
            >
              New Video
            </Button>
          </div>
        </div>

        {/* Table View */}
        {view === "table" && (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">#</TableHead>
                  <TableHead className="w-[110px]">Platform</TableHead>
                  <TableHead className="w-[120px]">Format</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead className="min-w-[250px]">Description</TableHead>
                  <TableHead className="min-w-[300px]">Caption</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIdeas.map((idea) => (
                  <TableRow key={idea.id}>
                    <TableCell className="font-medium">{idea.id}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          idea.platform === "Instagram"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {idea.platform}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{idea.format}</TableCell>
                    <TableCell className="font-medium">{idea.title}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {idea.description}
                    </TableCell>
                    <TableCell className="text-sm whitespace-pre-wrap">
                      {idea.caption}
                    </TableCell>
                  </TableRow>
                ))}
                {filteredIdeas.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No ideas for this filter
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        )}

        {/* Card View */}
        {view === "cards" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredIdeas.map((idea) => (
              <Card key={idea.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge
                      variant={
                        idea.platform === "Instagram" ? "default" : "secondary"
                      }
                    >
                      {idea.platform}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {idea.format}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{idea.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {idea.description}
                  </p>
                  <div className="rounded-md bg-muted p-3">
                    <p className="text-xs font-medium mb-1 text-muted-foreground">
                      Caption
                    </p>
                    <p className="text-sm whitespace-pre-wrap">
                      {idea.caption}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filteredIdeas.length === 0 && (
              <p className="col-span-2 text-center py-8 text-muted-foreground">
                No ideas for this filter
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
