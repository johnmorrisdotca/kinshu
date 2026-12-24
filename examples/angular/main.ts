import "@angular/compiler";
import { provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { MoneyComponent } from "./money.component";

bootstrapApplication(MoneyComponent, { providers: [provideZonelessChangeDetection()] });
