import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { PageComponent } from './pages/page.component';
import { ContactComponent } from './pages/contact.component';
import { LoginComponent } from './pages/login.component';
import { AdminComponent } from './pages/admin.component';
import { authGuard } from './core/auth.guard';
import { EngagementsComponent } from './pages/engagements.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'engagements', component: EngagementsComponent },
  { path: 'admin/login', component: LoginComponent },
  { path: 'admin', component: AdminComponent, canActivate: [authGuard] },
  { path: ':slug', component: PageComponent },   // about, banking, finacle, apps, managed, cloud, industries, careers
  { path: '**', redirectTo: '' }
];
