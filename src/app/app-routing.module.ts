import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'ficha',
    pathMatch: 'full',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadChildren: () =>
      import('./pages/login/login.module').then((m) => m.LoginPageModule),
  },
  {
    path: 'folder/:folder',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./folder/folder.module').then((m) => m.FolderPageModule),
  },
  {
    path: 'ficha',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/ficha/ficha.module').then((m) => m.FichaPageModule),
  },
  {
    path: 'livro',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/livro/livro.module').then((m) => m.LivroPageModule),
  },
  {
    path: 'grafos',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/grafos/grafos.module').then((m) => m.GrafosPageModule),
  },
  {
    path: '**',
    redirectTo: 'ficha',
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      preloadingStrategy: PreloadAllModules,
      bindToComponentInputs: true,
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
