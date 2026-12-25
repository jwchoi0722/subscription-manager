import { useState } from 'react'
import { useForm, useWatch, Controller, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from 'zod'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

import type { Subscription } from "./data";
import { TimeUnit, SubscriptionStatus } from "./data";
import { convertDashedStringToDate } from "./dateTimeService";

const durationUnitOptions: { label: string, value: string }[] = Object.values(TimeUnit).map((unit: string) => ({ label: unit.toLowerCase(), value: unit }));

const dateFormat = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }); // en-CA format returns YYYY-MM-DD

const subscriptionFormSchema = z.object({
  service: z.string()
    .min(1, "Must have a Service."),
  servicePlan: z.string()
    .max(100, "Service Plan cannot be longer than 100 characters."),
  name: z.string()
    .max(100, "Name cannot be longer than 100 characters."),
  status: z.string()
    .refine((val) => Object.values(SubscriptionStatus).includes(val as SubscriptionStatus)),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  durationLength: z.coerce.number<number>()
    .min(1, "Must be 1 or higher."), // <input type="number"> returns string, needs to be coerced to number
  durationUnit: z.string()
    .refine((val) => Object.values(TimeUnit).includes(val as TimeUnit)),
  amount: z.coerce.number<number>(), // <input type="number"> returns string, needs to be coerced to number
  priceCurrency: z.string(),
  totalAmount: z.coerce.number<number>(), // <input type="number"> returns string, needs to be coerced to number
  isAutoRenew: z.boolean(),
  isChanged: z.boolean()
})
.refine((data) => data.startDate <= data.endDate, {
  error: "End Date must be on or after Start Date.",
  path: ["startDate"]
});
type SubscriptionFormSchema = z.infer<typeof subscriptionFormSchema>;

function SubscriptionModal({ isAdd, initSubscription, serviceProps, closeModal, onSave }: 
  { 
    isAdd: boolean, 
    initSubscription: Subscription, 
    serviceProps: Map<string, { color: string, link: string, planNames: Set<string> }>,
    closeModal: () => void, 
    onSave: (subscription: Subscription) => void 
  }) 
{
  const initialFormData: SubscriptionFormSchema = {
    service: initSubscription.service,
    servicePlan: initSubscription.servicePlan,
    name: initSubscription.name,
    status: initSubscription.status,
    startDate: dateFormat.format(initSubscription.start),
    endDate: dateFormat.format(initSubscription.end),
    durationLength: initSubscription.durationLength,
    durationUnit: initSubscription.durationUnit,
    amount: initSubscription.priceAmount,
    priceCurrency: initSubscription.priceCurrency,
    totalAmount: initSubscription.totalAmount,
    isAutoRenew: initSubscription.isAutoRenew,
    isChanged: initSubscription.isChanged,
  };

  const { control, handleSubmit, trigger, formState: { isValid, isSubmitting } } = useForm<SubscriptionFormSchema>({
    resolver: zodResolver(subscriptionFormSchema),
    mode: "onChange",
    defaultValues: initialFormData
  });

  const selectedService = useWatch({ control, name: "service" });

  const [isNewService, setIsNewService] = useState(false);

  const onSubmit: SubmitHandler<SubscriptionFormSchema> = (formData: SubscriptionFormSchema) => {
    const validationResult = subscriptionFormSchema.safeParse(formData);
    if (!validationResult.success) {
      return;
    }

    const newSub: Subscription = {
      id: initSubscription?.id ?? -1,
      service: formData.service,
      servicePlan: formData.servicePlan,
      name: formData.name,
      status: formData.status as SubscriptionStatus,
      start: convertDashedStringToDate(formData.startDate),
      end: convertDashedStringToDate(formData.endDate),
      durationLength: formData.durationLength,
      durationUnit: formData.durationUnit as TimeUnit,
      priceAmount: formData.amount,
      priceCurrency: "CAD",
      totalAmount: formData.totalAmount,
      isAutoRenew: formData.isAutoRenew,
      isChanged: false // TODO support 'change subscription' functionality
    }

    onSave(newSub);

    closeModal();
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
            {isAdd ? "Add New Subscription" : "Edit Subscription"}
          </DialogTitle>
        </DialogHeader>
        
        <div id={(isAdd ? "add" : "edit") + "_subscription_modal"} className="pr-2 max-h-[80vh] overflow-x-hidden overflow-y-scroll">
          <form onSubmit={handleSubmit(onSubmit)} className="text-left">
            <FieldGroup>
              <Controller
                name="service"
                control={control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="service_name">Service:</FieldLabel>
                    <div className="flex flex-row">
                      {!isNewService && <Select name={field.name} id="service_name"
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="grow">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Select a Service</SelectItem>
                          {Array.from(serviceProps.keys()).map((service: string) => 
                            <SelectItem key={"service_option_" + service} value={service}>
                              {service}
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>}
                      {isNewService && 
                        <Input type="text" placeholder="Enter a new Service"
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      }
                      <Button onClick={() => {
                        field.onChange("");
                        setIsNewService(!isNewService);
                      }}>
                        {isNewService ? "Select" : "+ New"}
                      </Button>
                    </div>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )} 
              />
              <Controller
                name="servicePlan"
                control={control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="service_plan_name">Plan:</FieldLabel>
                    <Input type="text" id="service_plan_name" 
                      {...field} placeholder={isAdd ? "Premium" : ""} aria-invalid={fieldState.invalid} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    {selectedService && (serviceProps.get(selectedService)?.planNames?.size ?? 0) > 0 &&
                      <Accordion>
                        <AccordionItem>
                          <AccordionTrigger>
                            <p>Choose from recent plans?</p>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div id="service_plan_suggestions" className="flex flex-cols-3 flex-wrap gap-1">
                              {Array.from(serviceProps.get(selectedService)?.planNames ?? new Set<string>()).map((planName: string) => 
                                <Button variant="outline" className="flex-1 min-w-0" onClick={() => field.onChange(planName)} title={planName}>
                                  <span className="truncate">{planName}</span>
                                </Button>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    }
                  </Field>
                )}
              />
              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="sub_name">Name:</FieldLabel>
                    <Input type="text" id="sub_name" 
                      {...field} placeholder={isAdd ? "Streamer (Premium)" : ""} aria-invalid={fieldState.invalid} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <FieldGroup className="grid grid-cols-2">
                <Controller
                  name="startDate"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="start_date">Start Date:</FieldLabel>
                      <Input type="date" id="start_date" {...field} />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name="endDate"
                  control={control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="end_date">End Date:</FieldLabel>
                      <Input type="date" id="end_date" {...field} onChange={(event) => {
                        // manually re-trigger validation check on a linked field
                        field.onChange(event.target.value);
                        trigger("startDate");
                      }} />
                    </Field>
                  )}
                />
              </FieldGroup>
              
              <FieldGroup className="grid grid-cols-3">
                <Controller
                  name="durationLength"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field className="col-span-2">
                      <div className="flex">
                        <FieldLabel htmlFor="duration_length">Duration:</FieldLabel>
                        <Input type="number" id="duration_length"
                          {...field} aria-invalid={fieldState.invalid} />
                      </div>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name="durationUnit"
                  control={control}
                  render={({ field }) => (
                    <Field className="col-span-1">
                      <Select name={field.name} id="duration_unit" items={durationUnitOptions}
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {durationUnitOptions.map((option) => (
                            <SelectItem key={"timeunit_option_" + option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />
              </FieldGroup>

              <Controller
                name="amount"
                control={control}
                render={({ field, fieldState }) => (
                  <Field orientation="horizontal">
                    <FieldLabel htmlFor="amount">Amount:</FieldLabel>
                    <Input type="number" id="amount" 
                      {...field} step="0.01" aria-invalid={fieldState.invalid}  />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Controller
                name="totalAmount"
                control={control}
                render={({ field, fieldState }) => (
                  <Field orientation="horizontal">
                    <FieldLabel htmlFor="total_amount">Total:</FieldLabel>
                    <Input type="number" id="total_amount"
                      {...field} step="0.01" aria-invalid={fieldState.invalid} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Field orientation="horizontal">
                    <FieldLabel htmlFor="status">Status:</FieldLabel>
                    <Select name={field.name} id="status"
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(SubscriptionStatus).map((status: string) => (
                          <SelectItem key={"status_option_" + status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
              
              <Controller
                name="isAutoRenew"
                control={control}
                render={({ field }) => (
                  <Field orientation="horizontal">
                    <FieldLabel htmlFor="is_auto_renew">Auto-Renew:</FieldLabel>
                    <Checkbox id="is_auto_renew"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </Field>
                )} 
              />

              <Field>
                <Button type="submit" disabled={!isValid || isSubmitting}>
                  Save
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </div>

      </DialogContent>
    </Dialog>
  );
}

export default SubscriptionModal;