(() => {
 const internal = location.pathname.includes('/pages/');
 const prefix = internal ? '' : 'pages/';
 const logged = () => Boolean(window.Nexo?.usuario());
 const dialog = document.createElement('dialog');
 dialog.className = 'nx-access'; dialog.setAttribute('aria-labelledby','nxAccessTitle'); dialog.setAttribute('aria-describedby','nxAccessText');
 dialog.innerHTML = `<button type="button" class="nx-access-close" aria-label="Fechar janela">×</button><div class="nx-access-icon" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="3"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1"/></svg></div><h2 id="nxAccessTitle">Vamos continuar juntos?</h2><p id="nxAccessText">Entre na sua conta Nexo para acessar essa funcionalidade.</p><p>É gratuito e você pode continuar aprendendo no seu ritmo.</p><a class="nx-access-primary" href="${prefix}login.html">Entrar na minha conta</a><a class="nx-access-outline" href="${prefix}cadastro.html">Criar conta gratuita</a><button type="button" class="nx-access-back">Continuar navegando</button>`;
 document.body.append(dialog);
 let direct = false;
 function close(){dialog.close();}
 dialog.querySelectorAll('button').forEach(b=>b.addEventListener('click',close));
 dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
 dialog.addEventListener('close',()=>{if(direct)location.replace('../index.html');});
 function requireAccount(){if(logged())return true;if(!dialog.open)dialog.showModal();return false;}
 window.NexoAcesso={requireAccount};
 const actions='.profile-avatar, .appointment-button, .donate-button, #proConfirm, #agendaSave, #agendaUpdate, .agenda-edit, .agenda-delete, #fabNovo, #formPost button[type=submit], #feed [data-acao], #sugestoes [data-acao], a[href$="perfil.html"], a[href*="configuracoes.html"]';
 document.addEventListener('click',e=>{if(e.target.closest(actions)&&!requireAccount()){e.preventDefault();e.stopImmediatePropagation();}},true);
 document.addEventListener('submit',e=>{if(e.target.matches('#agendaForm,#formPost,[data-form-comentario]')&&!requireAccount()){e.preventDefault();e.stopImmediatePropagation();}},true);
 if(internal && /\/(perfil|configuracoes)\.html$/.test(location.pathname)&&!logged()){
 direct=true;document.querySelectorAll('main').forEach(m=>m.hidden=true);requireAccount();
 }
 if(!internal && logged()){
 const actions=document.querySelector('.nav-actions');if(actions){const a=document.createElement('a');a.className='home-profile-avatar';a.href='pages/perfil.html';a.setAttribute('aria-label','Meu perfil');const foto=Nexo.usuario()?.foto;if(foto && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(foto)){const img=document.createElement('img');img.src=foto;img.alt='';a.append(img);}else{a.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-6 8-6s8 2 8 6"/></svg>';}actions.replaceChildren(a);}
 const mobile=document.querySelector('.nav-links .so-celular');if(mobile){mobile.href='pages/perfil.html';mobile.hidden=true;mobile.style.display='none';}
 }
})();