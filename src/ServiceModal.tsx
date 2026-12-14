import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import { useForm, Controller, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from 'zod'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

import type { Service } from "./data";

const DEFAULT_COLOR: string = "#2f71ed";
const COLOR_REGEX_PATTERN: RegExp = /^([0-9a-fA-F]{3}){1,2}$/;

const validateColorString = function(val: string): boolean {
  if (val.length < 3 || val.length > 7) {
    return false;
  }

  let s: string = val + "";
  if (s[0] == "#") {
    s = s.slice(1);
  }
  
  return COLOR_REGEX_PATTERN.test(s);
}

const serviceFormSchema = z.object({
  name: z.string()
    .max(100, "Name cannot be longer than 100 characters."),
  homeUrl: z.url("Invalid URL.")
    .max(200, "URL cannot be longer than 200 characters.")
    .or(z.literal('')),
  accountUrl: z.url("Invalid URL.")
    .max(200, "URL cannot be longer than 200 characters.")
    .or(z.literal('')),
  color: z.stringFormat("color-hex", validateColorString, 
    "Invalid color (requires #RRGGBB or #RGB format).")
});
type ServiceFormSchema = z.infer<typeof serviceFormSchema>;

function ServiceModal({ initService, isEdit, closeModal, onSave }: { initService?: Service, isEdit: boolean, closeModal: () => void, onSave: (service: Service) => void }) {
  const title: string = isEdit ? "Edit Service" : "Add New Service";
  const initialFormData: ServiceFormSchema = (isEdit && initService !== undefined) ? 
    {
      name: initService.name,
      homeUrl: initService.homeUrl as string,
      accountUrl: initService.accountUrl as string,
      color: initService.color as string,
    } : {
      name: "",
      homeUrl: "",
      accountUrl: "",
      color: DEFAULT_COLOR,
    };
  const { control, handleSubmit } = useForm<ServiceFormSchema>({
    resolver: zodResolver(serviceFormSchema),
    reValidateMode: "onChange",
    defaultValues: initialFormData
  });

  const [color, setColor] = useState(initialFormData.color);

  const onSubmit: SubmitHandler<ServiceFormSchema> = (formData: ServiceFormSchema) => {
    const validationResult = serviceFormSchema.safeParse(formData);
    if (!validationResult.success) {
      console.log("validation error: " + validationResult.error);
      return;
    }

    let color: string = formData.color;
    if (color[0] !== "#") {
      color = "#" + color;
    }

    const service: Service = {
      id: (isEdit && initService !== undefined ? initService.id : Math.floor(Date.now() / 10)),
      name: formData.name,
      homeUrl: formData.homeUrl,
      accountUrl: formData.accountUrl,
      color: color
    };

    onSave(service);
  }

  return (
    <Dialog open={true}
      onOpenChange={(open) => {
        if (!open) {
          closeModal();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {title}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="name"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="service_name">Name:</FieldLabel>
                  <Input type="text" id="service_name" {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}>
            </Controller>
            <Controller
              name="homeUrl"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="service_home_url">Home URL:</FieldLabel>
                  <Input type="text" id="service_home_url" {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}>
            </Controller>
            <Controller
              name="accountUrl"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="service_account_url">Account URL:</FieldLabel>
                  <Input type="text" id="service_account_url" {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}>
            </Controller>
            <Controller
              name="color"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="service_color">Color:</FieldLabel>
                  <HexColorPicker color={color} onChange={(newColor: string) => {
                    setColor(newColor);
                    field.onChange(newColor);
                  }} />
                  <Input type="text" id="service_color" 
                    value={field.value} onChange={(e) => {
                      setColor(e.target.value);
                      field.onChange(e.target.value);
                  }} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}>
            </Controller>
            
            <Field>
              <div className="add-service-save-button">
                <Button type="submit">
                  Save
                </Button>
              </div>
            </Field>
          </FieldGroup>
        </form>

      </DialogContent>
    </Dialog>
  );
}

export default ServiceModal;
