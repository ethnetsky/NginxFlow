<?php
// Detectamos el nombre del archivo actual (ej: wizard.php, interno.php, config.php)
include_once 'head.php';
$current_page = basename($_SERVER['SCRIPT_NAME']);

?>
						
<nav class="navbar navbar-expand-lg border-bottom bg-body">
		<div class="container">
			<a class="logo-light" href="/" rel="home">
				<img src="/img/lgo.png" alt="Logo Light"
			</a>
			<div class="d-flex align-items-center">
				<?php if ($current_page !== 'index.php'): ?>
				<a href="/<?php echo $sel_lang; ?>/" 
					class="btn btn-link nav-link rounded-circle p-2 nav-hover-effect me-2"
					data-bs-toggle="tooltip"
					data-bs-placement="bottom"
					title="<?php echo $lang['nav_home'] ?? 'Inicio'; ?>">
					<i class="bi bi-house-fill"></i>
				</a>
				<?php endif; ?>
				<div class="dropdown me-2">
					<button class="btn btn-link nav-link rounded-circle p-2 nav-hover-effect" 
							id="bd-theme" type="button" data-bs-toggle="dropdown" 
							data-bs-toggle="tooltip" data-bs-placement="bottom" 
							title='<?php echo $lang['theme_title']; ?>'>
						<i class="bi bi-circle-half"></i>
					</button>
					<ul class="dropdown-menu dropdown-menu-end" aria-labelledby="bd-theme">
						<li><button type="button" class="dropdown-item" data-bs-theme-value="light"><i class="bi bi-sun-fill me-2"></i><?php echo $lang['theme_light']; ?></button></li>
						<li><button type="button" class="dropdown-item" data-bs-theme-value="dark"><i class="bi bi-moon-stars-fill me-2"></i><?php echo $lang['theme_dark']; ?></button></li>
					</ul>
				</div>

				<div class="dropdown">
					<button class="btn btn-link nav-link rounded-circle p-2 nav-hover-effect" 
							type="button" data-bs-toggle="dropdown" 
							data-bs-toggle="tooltip" data-bs-placement="bottom" 
							title='<?php echo $lang['lang_title']; ?>'>
						<i class="bi bi-translate"></i>
					</button>
					<ul class="dropdown-menu dropdown-menu-end">
						<li>
							<a class="dropdown-item <?php echo ($sel_lang === 'es') ? 'active' : ''; ?>" href="<?php echo url($current_page, 'es'); ?>">
								Español
							</a>
						</li>
						<li>
							<a class="dropdown-item <?php echo ($sel_lang === 'en') ? 'active' : ''; ?>" href="<?php echo url($current_page, 'en'); ?>">
								English
							</a>
						</li>
					</ul>
				</div>
			</div>
		</div>
	</nav>