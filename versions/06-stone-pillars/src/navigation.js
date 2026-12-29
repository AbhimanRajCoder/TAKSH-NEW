// Native popovers handle Escape, outside presses and focus return. A link
// to a section on the current page also needs to dismiss the menu.
const nav = document.querySelector('#nav')
function closeMenu() {
  if (nav.matches(':popover-open')) nav.hidePopover()
}

nav.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu()
})
matchMedia('(max-width: 1000px)').addEventListener('change', closeMenu)
