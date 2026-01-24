import { getSystemSettings, updateSetting } from "@/app/actions/settings-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Settings } from "lucide-react";
import { revalidatePath } from "next/cache";

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const settings = await getSystemSettings();

  async function saveAction(formData: FormData) {
      'use server';
      const key = formData.get('key') as string;
      const value = formData.get('value') as string;
      await updateSetting(key, value);
  }

  return (
    <div className="space-y-6">
      <div>
           <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
           <p className="text-muted-foreground">Manage global configurations for the school portal.</p>
      </div>

      <div className="grid gap-6">
        {settings.length > 0 ? (
            settings.map((setting: any) => (
                <Card key={setting.key}>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-medium flex items-center gap-2">
                             <Settings className="h-4 w-4 text-muted-foreground" />
                             {setting.label || setting.key}
                        </CardTitle>
                        <CardDescription>{setting.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form action={saveAction} className="flex gap-4 items-center">
                            <input type="hidden" name="key" value={setting.key} />
                            <div className="flex-1">
                                <Label htmlFor={setting.key} className="sr-only">{setting.label}</Label>
                                <Input 
                                    id={setting.key} 
                                    name="value" 
                                    defaultValue={setting.value} 
                                    className="max-w-md"
                                />
                            </div>
                            <Button type="submit" size="sm">
                                <Save className="h-4 w-4 mr-2" /> Save
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            ))
        ) : (
            <Card>
                <CardContent className="py-10 text-center text-muted-foreground">
                    No settings found. Please run the schema migration script.
                </CardContent>
            </Card>
        )}
      </div>
    </div>
  );
}
