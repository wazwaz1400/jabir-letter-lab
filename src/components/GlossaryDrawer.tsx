import { useState } from 'react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Search, BookOpen } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '@/lib/glossary';

interface GlossaryDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlossaryDrawer({ open, onOpenChange }: GlossaryDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredEntries = GLOSSARY_ENTRIES.filter((entry) => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      entry.termEn.toLowerCase().includes(query) ||
      entry.termAr.includes(searchQuery) ||
      entry.shortEn.toLowerCase().includes(query) ||
      entry.shortAr.includes(searchQuery)
    );
  });
  
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Glossary of Terms
          </SheetTitle>
          <SheetDescription>
            Key concepts in Jabirian letter balance theory
          </SheetDescription>
        </SheetHeader>
        
        <div className="mt-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search terms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>
          
          <div className="space-y-6">
            {filteredEntries.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No entries found matching "{searchQuery}"</p>
              </div>
            )}
            
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="border-b border-border pb-4 last:border-0">
                <div className="flex flex-col gap-1 mb-2">
                  <h3 className="font-semibold text-foreground">
                    {entry.termEn}
                  </h3>
                  <h4 className="font-arabic text-base text-primary" dir="rtl">
                    {entry.termAr}
                  </h4>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {entry.shortEn}
                  </p>
                  <p className="text-sm text-muted-foreground font-arabic leading-relaxed" dir="rtl">
                    {entry.shortAr}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
