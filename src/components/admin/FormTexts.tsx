import { useServerFn } from "@tanstack/react-start";
import { Pencil } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { saveContent } from "@/lib/admin.functions";
import {
  builtInText,
  FORM_TEXT_GROUPS,
  formTextStorageKey,
  resolveText,
  type FormTextKey,
} from "@/lib/form-texts";
import { LANG_LABELS, LANGS, type Lang } from "@/lib/i18n";

import { Pill, Row, TextField, useAdminAction, type AdminData } from "./shared";

type Form = { key: FormTextKey } & Record<Lang, string>;
const LANG_NAME: Record<Lang, string> = { en: "English", ti: "Tigrinya", sv: "Swedish" };

export function FormTextAdmin({ rows }: { rows: AdminData["content"] }) {
  const [form, setForm] = useState<Form | null>(null);
  const save = useAdminAction(useServerFn(saveContent), "Text saved", () => setForm(null));

  // A language left as the built-in wording is stored empty, so it keeps following the built-in wording.
  const stored = (f: Form, lang: Lang) =>
    f[lang].trim() === builtInText(f.key, lang) ? "" : f[lang].trim();

  return (
    <div className="space-y-8">
      <p className="text-muted-foreground">
        The wording of the baptism, wedding and funeral request forms on the Church Services page,
        in each language. Change a text and save; clear a box to go back to the original wording.
      </p>
      {FORM_TEXT_GROUPS.map((group) => (
        <section key={group.title} className="space-y-3">
          <h2 className="text-2xl text-primary">{group.title}</h2>
          <ul className="space-y-3">
            {group.keys.map((key) => {
              const row = rows.find((r) => r.key === formTextStorageKey(key));
              const edited = !!row && LANGS.some((l) => row[`value_${l}`].trim());
              return (
                <Row
                  key={key}
                  title={builtInText(key, "en")}
                  meta={
                    <Pill tone={edited ? "gold" : "muted"}>
                      {edited ? "Edited" : "Original wording"}
                    </Pill>
                  }
                  actions={
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setForm({
                          key,
                          en: resolveText(rows, key, "en"),
                          ti: resolveText(rows, key, "ti"),
                          sv: resolveText(rows, key, "sv"),
                        })
                      }
                    >
                      <Pencil className="size-4" />
                      <span>Edit</span>
                    </Button>
                  }
                >
                  <p lang="ti" className="text-muted-foreground">
                    {resolveText(rows, key, "ti")}
                  </p>
                </Row>
              );
            })}
          </ul>
        </section>
      ))}
      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{form ? builtInText(form.key, "en") : ""}</DialogTitle>
            <DialogDescription>
              Clear a box and save to go back to the original wording in that language.
            </DialogDescription>
          </DialogHeader>
          {form && (
            <div className="space-y-4">
              {(["ti", "sv", "en"] as const).map((l) => (
                <TextField
                  key={l}
                  label={l === "en" ? LANG_LABELS.en : `${LANG_LABELS[l]} (${LANG_NAME[l]})`}
                  lang={l}
                  long={builtInText(form.key, "en").length > 60}
                  value={form[l]}
                  onChange={(v) => setForm({ ...form, [l]: v })}
                />
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setForm(null)}>
              Cancel
            </Button>
            <Button
              disabled={save.isPending}
              onClick={() =>
                form &&
                save.mutate({
                  key: formTextStorageKey(form.key),
                  value_en: stored(form, "en"),
                  value_ti: stored(form, "ti"),
                  value_sv: stored(form, "sv"),
                })
              }
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
