import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import type { LetterBalanceResponse } from '@/types/api';

interface ExpertAnnotationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysisId: string;
  substanceName: string;
  systemId: string;
  result: LetterBalanceResponse;
  onSubmit: (data: {
    corrections: {
      element?: 'Fire' | 'Water' | 'Air' | 'Earth';
      hotCold?: number;
      wetDry?: number;
    };
    metadata: {
      confidence: 'low' | 'medium' | 'high';
      notes: string;
      tags?: string[];
      literarySource?: string;
      disagreementReason?: string;
    };
  }) => void;
}

export function ExpertAnnotationDialog({
  open,
  onOpenChange,
  substanceName,
  result,
  onSubmit,
}: ExpertAnnotationDialogProps) {
  const [element, setElement] = useState<string>('');
  const [hotCold, setHotCold] = useState<string>('');
  const [wetDry, setWetDry] = useState<string>('');
  const [confidence, setConfidence] = useState<'low' | 'medium' | 'high'>('medium');
  const [notes, setNotes] = useState('');
  const [literarySource, setLiterarySource] = useState('');
  const [disagreementReason, setDisagreementReason] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSubmit = () => {
    const corrections: {
      element?: 'Fire' | 'Water' | 'Air' | 'Earth';
      hotCold?: number;
      wetDry?: number;
    } = {};

    if (element && element !== 'none') {
      corrections.element = element as 'Fire' | 'Water' | 'Air' | 'Earth';
    }
    if (hotCold) {
      const val = parseInt(hotCold, 10);
      if (!isNaN(val) && val >= -4 && val <= 4) {
        corrections.hotCold = val;
      }
    }
    if (wetDry) {
      const val = parseInt(wetDry, 10);
      if (!isNaN(val) && val >= -4 && val <= 4) {
        corrections.wetDry = val;
      }
    }

    onSubmit({
      corrections,
      metadata: {
        confidence,
        notes,
        tags,
        literarySource: literarySource || undefined,
        disagreementReason: disagreementReason || undefined,
      },
    });

    setElement('');
    setHotCold('');
    setWetDry('');
    setConfidence('medium');
    setNotes('');
    setLiterarySource('');
    setDisagreementReason('');
    setTags([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Expert Annotation</DialogTitle>
          <DialogDescription>
            Provide expert corrections for <span className="font-semibold">{substanceName}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Current Element</p>
              <p className="text-base font-medium">{result.dominant_element}</p>
            </div>
            <div>
              <Label htmlFor="correct-element">Correct Element</Label>
              <Select value={element} onValueChange={setElement}>
                <SelectTrigger id="correct-element">
                  <SelectValue placeholder="Leave as-is" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Leave as-is</SelectItem>
                  <SelectItem value="Fire">Fire (نار)</SelectItem>
                  <SelectItem value="Water">Water (ماء)</SelectItem>
                  <SelectItem value="Air">Air (هواء)</SelectItem>
                  <SelectItem value="Earth">Earth (تراب)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Current Hot/Cold</p>
              <p className="text-base font-medium">{result.hot_cold_value}</p>
            </div>
            <div>
              <Label htmlFor="correct-hot-cold">Correct Hot/Cold (-4 to +4)</Label>
              <Input
                id="correct-hot-cold"
                type="number"
                min="-4"
                max="4"
                value={hotCold}
                onChange={(e) => setHotCold(e.target.value)}
                placeholder="Leave as-is"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Current Wet/Dry</p>
              <p className="text-base font-medium">{result.moist_dry_value}</p>
            </div>
            <div>
              <Label htmlFor="correct-wet-dry">Correct Wet/Dry (-4 to +4)</Label>
              <Input
                id="correct-wet-dry"
                type="number"
                min="-4"
                max="4"
                value={wetDry}
                onChange={(e) => setWetDry(e.target.value)}
                placeholder="Leave as-is"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="confidence">Confidence Level</Label>
            <Select value={confidence} onValueChange={(v) => setConfidence(v as 'low' | 'medium' | 'high')}>
              <SelectTrigger id="confidence">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low - Uncertain</SelectItem>
                <SelectItem value="medium">Medium - Reasonably sure</SelectItem>
                <SelectItem value="high">High - Very confident</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="notes">Notes (required)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Explain the reasoning for your corrections..."
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="literary-source">Literary Source (optional)</Label>
            <Input
              id="literary-source"
              value={literarySource}
              onChange={(e) => setLiterarySource(e.target.value)}
              placeholder="e.g., Kitab al-Khawass al-Kabir, p. 45"
            />
          </div>

          <div>
            <Label htmlFor="disagreement-reason">Reason for Disagreement (optional)</Label>
            <Input
              id="disagreement-reason"
              value={disagreementReason}
              onChange={(e) => setDisagreementReason(e.target.value)}
              placeholder="Why does the system result differ from expert knowledge?"
            />
          </div>

          <div>
            <Label htmlFor="tags">Tags</Label>
            <div className="flex gap-2">
              <Input
                id="tags"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add tag and press Enter"
              />
              <Button type="button" onClick={handleAddTag} size="sm">
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-destructive"
                      aria-label={`Remove tag ${tag}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!notes.trim()}>
            Save Annotation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
