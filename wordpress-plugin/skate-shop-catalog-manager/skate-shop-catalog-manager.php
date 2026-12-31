<?php
/**
 * Plugin Name: Skate Shop Catalog Manager
 * Description: Persian, mobile-first catalog management for WooCommerce products. Catalog only; no commerce workflows.
 * Version: 0.1.0
 * Requires at least: 6.4
 * Requires PHP: 8.0
 * Requires Plugins: woocommerce
 * Text Domain: skate-shop-catalog-manager
 */

if (!defined('ABSPATH')) {
    exit;
}

final class Skate_Shop_Catalog_Manager {
    private const VERSION = '0.1.0';
    private const MENU_SLUG = 'skate-shop-catalog';
    private const NONCE_ACTION = 'sscm_save_product';
    private const META_SEO_TITLE = '_sscm_seo_title';
    private const META_SEO_DESCRIPTION = '_sscm_seo_description';
    private const META_IMAGE_ALT = '_sscm_image_alt';
    private const META_GALLERY_ALTS = '_sscm_gallery_image_alts';
    private const ARCHIVED_STATUS = 'sscm_archived';

    public static function boot(): void {
        add_action('init', [self::class, 'ensure_catalog_manager_role'], 1);
        add_action('init', [self::class, 'register_archived_status']);
        add_action('admin_menu', [self::class, 'register_menu']);
        add_action('admin_init', [self::class, 'handle_save']);
        add_action('admin_enqueue_scripts', [self::class, 'enqueue_assets']);
        add_filter('login_redirect', [self::class, 'manager_login_redirect'], 10, 3);
        add_action('admin_init', [self::class, 'restrict_manager_admin']);
        add_filter('rest_pre_dispatch', [self::class, 'restrict_manager_rest_api'], 10, 3);
        add_filter('ajax_query_attachments_args', [self::class, 'allow_shared_media_query']);
        add_filter('admin_bar_menu', [self::class, 'remove_admin_bar_items'], 999);
        add_action('woocommerce_blocks_loaded', [self::class, 'register_store_api_extension']);
    }

    /**
     * Expose only product-specific public presentation metadata through the
     * public WooCommerce Store API. Never expose manager-only or draft data.
     */
    public static function register_store_api_extension(): void {
        if (!function_exists('woocommerce_store_api_register_endpoint_data')) {
            return;
        }

        woocommerce_store_api_register_endpoint_data([
            'endpoint' => \Automattic\WooCommerce\StoreApi\Schemas\V1\ProductSchema::IDENTIFIER,
            'namespace' => 'skate-shop-catalog-manager',
            'data_callback' => [self::class, 'store_api_product_data'],
            'schema_callback' => [self::class, 'store_api_product_schema'],
            'schema_type' => ARRAY_A,
        ]);
    }

    public static function store_api_product_data($product): array {
        if (!$product instanceof WC_Product || get_post_status($product->get_id()) !== 'publish') {
            return [];
        }

        $gallery_ids = array_filter(array_map('absint', explode(',', (string) get_post_meta($product->get_id(), '_product_image_gallery', true))));
        $saved_gallery_alts = get_post_meta($product->get_id(), self::META_GALLERY_ALTS, true);
        $gallery_image_alts = [];
        foreach ($gallery_ids as $attachment_id) {
            if (!wp_attachment_is_image($attachment_id)) {
                continue;
            }
            $gallery_image_alts[] = [
                'id' => (int) $attachment_id,
                'alt' => is_array($saved_gallery_alts) && isset($saved_gallery_alts[$attachment_id])
                    ? sanitize_text_field((string) $saved_gallery_alts[$attachment_id])
                    : '',
            ];
        }

        return [
            'seo_title' => sanitize_text_field((string) get_post_meta($product->get_id(), self::META_SEO_TITLE, true)),
            'seo_description' => sanitize_textarea_field((string) get_post_meta($product->get_id(), self::META_SEO_DESCRIPTION, true)),
            'image_alt' => sanitize_text_field((string) get_post_meta($product->get_id(), self::META_IMAGE_ALT, true)),
            'gallery_image_alts' => $gallery_image_alts,
        ];
    }

    public static function store_api_product_schema(): array {
        // WooCommerce ExtendSchema expects custom fields under a properties key.
        return [
            'properties' => [
                'seo_title' => [
                    'description' => 'Public product SEO title.',
                    'type' => 'string',
                    'readonly' => true,
                ],
                'seo_description' => [
                    'description' => 'Public product SEO description.',
                    'type' => 'string',
                    'readonly' => true,
                ],
                'image_alt' => [
                    'description' => 'Product-specific alternative text for the primary image.',
                    'type' => 'string',
                    'readonly' => true,
                ],
                'gallery_image_alts' => [
                    'description' => 'Product-specific alternative text for each gallery image.',
                    'type' => 'array',
                    'readonly' => true,
                    'items' => [
                        'type' => 'object',
                        'properties' => [
                            'id' => ['type' => 'integer'],
                            'alt' => ['type' => 'string'],
                        ],
                    ],
                ],
            ],
        ];
    }

    /**
     * Keep the dedicated role synchronized on activation and subsequent
     * requests. Existing roles are updated too, so plugin upgrades cannot
     * leave stale or accidentally added capabilities behind.
     */
    public static function ensure_catalog_manager_role(): void {
        $allowed_caps = [
            'read' => true,
            'upload_files' => true,
            'edit_products' => true,
            'edit_others_products' => true,
            'edit_published_products' => true,
            'publish_products' => true,
            'read_private_products' => true,
            'manage_product_terms' => true,
            'edit_product_terms' => true,
            'assign_product_terms' => true,
        ];

        if (!get_role('catalog_manager')) {
            add_role('catalog_manager', 'مدیر کاتالوگ', $allowed_caps);
        }

        $role = get_role('catalog_manager');
        if (!$role) {
            return;
        }

        foreach (array_keys($role->capabilities) as $capability) {
            if (!array_key_exists($capability, $allowed_caps)) {
                $role->remove_cap($capability);
            }
        }
        foreach ($allowed_caps as $capability => $grant) {
            $role->add_cap($capability, $grant);
        }
    }

    public static function activate(): void {
        self::ensure_catalog_manager_role();
        self::register_archived_status();
        flush_rewrite_rules();
    }

    public static function deactivate(): void {
        flush_rewrite_rules();
    }

    public static function register_archived_status(): void {
        register_post_status(self::ARCHIVED_STATUS, [
            'label' => 'بایگانی‌شده',
            'public' => false,
            'exclude_from_search' => true,
            'show_in_admin_all_list' => true,
            'show_in_admin_status_list' => true,
            'label_count' => _n_noop('بایگانی‌شده <span class="count">(%s)</span>', 'بایگانی‌شده <span class="count">(%s)</span>'),
        ]);
    }

    private static function is_catalog_manager(): bool {
        $user = wp_get_current_user();
        return in_array('catalog_manager', (array) $user->roles, true);
    }

    private static function can_manage(): bool {
        return current_user_can('edit_products') && current_user_can('upload_files');
    }

    /**
     * Reject malformed array/object values for fields that must be scalar.
     */
    private static function validate_scalar_post_fields(array $keys): void {
        foreach ($keys as $key) {
            if (isset($_POST[$key]) && !is_string($_POST[$key]) && !is_numeric($_POST[$key])) {
                wp_die('ساختار یکی از فیلدهای ارسالی معتبر نیست.', 400);
            }
        }
    }

    /**
     * Keep a partially updated product non-public and verify the fallback.
     */
    private static function force_draft(int $product_id): void {
        $result = wp_update_post([
            'ID' => $product_id,
            'post_status' => 'draft',
        ], true);
        if (is_wp_error($result) || (int) $result !== $product_id || get_post_status($product_id) !== 'draft') {
            wp_die('خطای بحرانی: بازگرداندن محصول به پیش‌نویس تأیید نشد. مدیر سایت باید وضعیت محصول را فوراً بررسی کند.', 500);
        }
    }

    /**
     * Catalog managers may select existing image attachments from the shared
     * media library, but this does not grant permission to edit attachment data.
     */
    private static function can_use_catalog_image(int $attachment_id): bool {
        $attachment = $attachment_id ? get_post($attachment_id) : null;
        if (
            !$attachment ||
            $attachment->post_type !== 'attachment' ||
            $attachment->post_status === 'trash' ||
            !wp_attachment_is_image($attachment_id)
        ) {
            return false;
        }
        return current_user_can('edit_post', $attachment_id)
            || (self::is_catalog_manager() && current_user_can('upload_files'));
    }

    public static function register_menu(): void {
        if (!self::can_manage()) {
            return;
        }
        add_menu_page(
            'مدیریت کاتالوگ',
            'مدیریت کاتالوگ',
            'edit_products',
            self::MENU_SLUG,
            [self::class, 'render_page'],
            'dashicons-products',
            26
        );
    }

    public static function enqueue_assets(string $hook): void {
        if (strpos($hook, self::MENU_SLUG) === false) {
            return;
        }
        wp_enqueue_media();
        wp_enqueue_style('common');
        wp_enqueue_script('jquery');
        wp_enqueue_script('jquery-ui-sortable');
        wp_add_inline_style('common', self::admin_css());
        wp_add_inline_script('jquery-ui-sortable', self::admin_js());
    }

    private static function admin_css(): string {
        return '
        .sscm-wrap{max-width:980px;margin:20px auto;direction:rtl;text-align:right}
        .sscm-wrap *{box-sizing:border-box}
        .sscm-header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
        .sscm-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:18px 0}
        .sscm-card,.sscm-panel{background:#fff;border:1px solid #dcdcde;border-radius:12px;padding:16px}
        .sscm-card strong{display:block;font-size:24px;margin-top:6px}
        .sscm-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}
        .sscm-toolbar input,.sscm-toolbar select{min-height:42px}
        .sscm-list{display:grid;gap:10px}
        .sscm-item{display:flex;align-items:center;gap:12px;min-width:0}
        .sscm-thumb{width:64px;height:64px;object-fit:cover;border-radius:8px;background:#f0f0f1;flex:none}
        .sscm-item-main{min-width:0;flex:1}
        .sscm-item-main strong{display:block;overflow-wrap:anywhere}
        .sscm-muted{color:#646970;font-size:12px}
        .sscm-form{display:grid;gap:14px}
        .sscm-field{display:grid;gap:6px}
        .sscm-field label{font-weight:600}
        .sscm-field input[type=text],.sscm-field input[type=url],.sscm-field textarea,.sscm-field select{width:100%;max-width:none;min-height:44px}
        .sscm-field textarea{min-height:110px}
        .sscm-actions{display:flex;gap:8px;flex-wrap:wrap;position:sticky;bottom:8px;background:#fff;padding:12px;border:1px solid #dcdcde;border-radius:12px;z-index:5}
        .sscm-gallery{display:flex;gap:8px;flex-wrap:wrap}
        .sscm-gallery figure{margin:0;position:relative}
        .sscm-gallery img{width:76px;height:76px;object-fit:cover;border-radius:8px}
        .sscm-gallery-alt{display:block;width:180px;max-width:100%;margin-top:6px}
        .sscm-gallery button{display:block;margin-top:4px}
        .sscm-notice{padding:12px;border-radius:8px;background:#f0f6fc;margin:12px 0}
        @media(max-width:600px){.sscm-cards{grid-template-columns:1fr}.sscm-wrap{margin:10px}.sscm-item{align-items:flex-start}.sscm-actions .button{min-height:42px;display:inline-flex;align-items:center}}
        ';
    }

    // A nowdoc prevents PHP from interpolating JavaScript jQuery dollar expressions.
    private static function admin_js(): string {
        return <<<'JS'
        jQuery(function($){
            let gallery=$('#sscm-gallery').data('items') || [];
            function syncGalleryFields(){
                $('#sscm-gallery-ids').val(gallery.map(x=>x.id).join(','));
                const alts={};
                gallery.forEach(function(item){alts[String(item.id)]=item.alt || '';});
                $('#sscm-gallery-alt-json').val(JSON.stringify(alts));
            }
            function renderGallery(){
                const box=$('#sscm-gallery').empty();
                gallery.forEach(function(item,index){
                    const figure=$('<figure/>',{class:'sscm-gallery-item'}).attr('data-index',index);
                    $('<img/>',{src:item.url,alt:''}).appendTo(figure);
                    $('<input/>',{type:'text',class:'sscm-gallery-alt',value:item.alt || '',placeholder:'متن جایگزین این تصویر','aria-label':'متن جایگزین تصویر گالری'}).on('input',function(){gallery[index].alt=$(this).val();syncGalleryFields();}).appendTo(figure);
                    $('<button/>',{type:'button',class:'button-link-delete',text:'حذف'}).on('click',function(){gallery.splice(index,1);renderGallery();}).appendTo(figure);
                    figure.appendTo(box);
                });
                syncGalleryFields();
                if(box.data('ui-sortable')) box.sortable('destroy');
                box.sortable({items:'.sscm-gallery-item',update:function(){const reordered=[];box.children('.sscm-gallery-item').each(function(){reordered.push(gallery[Number($(this).attr('data-index'))]);});gallery=reordered;renderGallery();}});
            }
            $('#sscm-featured').on('click',function(e){
                e.preventDefault();
                const frame=wp.media({title:'انتخاب تصویر اصلی',button:{text:'استفاده از تصویر'},multiple:false,library:{type:'image'}});
                frame.on('select',function(){const a=frame.state().get('selection').first().toJSON();$('#sscm-featured-id').val(a.id);$('#sscm-featured-preview').attr('src',a.url).show();});
                frame.open();
            });
            $('#sscm-gallery-add').on('click',function(e){
                e.preventDefault();
                const frame=wp.media({title:'انتخاب تصاویر گالری',button:{text:'افزودن تصاویر'},multiple:true,library:{type:'image'}});
                frame.on('select',function(){frame.state().get('selection').each(function(a){const v=a.toJSON();if(!gallery.some(x=>x.id===v.id))gallery.push({id:v.id,url:v.url,alt:''});});renderGallery();});
                frame.open();
            });
            renderGallery();
            $('#sscm-name').on('input',function(){if(!$('#sscm-seo-title').data('touched'))$('#sscm-seo-title').val($(this).val());});
            $('#sscm-seo-title').on('input',function(){$(this).data('touched',true);});
        });
        JS;
    }

    public static function render_page(): void {
        if (!self::can_manage()) {
            wp_die(esc_html__('شما اجازه دسترسی به این بخش را ندارید.', 'skate-shop-catalog-manager'), 403);
        }
        if (!class_exists('WooCommerce')) {
            echo '<div class="wrap"><h1>مدیریت کاتالوگ</h1><div class="notice notice-error"><p>برای استفاده از این افزونه، ابتدا WooCommerce باید نصب و فعال شود.</p></div></div>';
            return;
        }

        $edit_id = isset($_GET['product_id']) && is_scalar($_GET['product_id']) ? absint((string) $_GET['product_id']) : 0;
        $search = isset($_GET['s']) && is_string($_GET['s']) ? sanitize_text_field(wp_unslash($_GET['s'])) : '';
        $status_filter = isset($_GET['state']) && is_string($_GET['state']) ? sanitize_key(wp_unslash($_GET['state'])) : 'all';
        $category_filter = isset($_GET['product_cat']) && is_scalar($_GET['product_cat']) ? absint((string) $_GET['product_cat']) : 0;
        $current_page = isset($_GET['sscm_page']) && is_scalar($_GET['sscm_page']) ? max(1, absint((string) $_GET['sscm_page'])) : 1;

        echo '<div class="wrap sscm-wrap">';
        echo '<div class="sscm-header"><div><h1>مدیریت کاتالوگ</h1><p>مدیریت محصولات و تصاویر؛ بدون سفارش، پرداخت یا فروش آنلاین.</p></div><a class="button button-primary button-hero" href="' . esc_url(self::page_url(['action' => 'new'])) . '">افزودن محصول</a></div>';

        if (isset($_GET['sscm_saved'])) {
            echo '<div class="sscm-notice" role="status">تغییرات محصول ذخیره شد.</div>';
        }
        if ($edit_id || (isset($_GET['action']) && $_GET['action'] === 'new')) {
            self::render_editor($edit_id);
        } else {
            self::render_dashboard($search, $status_filter, $category_filter, $current_page);
        }
        echo '</div>';
    }

    private static function render_dashboard(string $search, string $status_filter, int $category_filter, int $current_page): void {
        $counts = wp_count_posts('product');
        $published = isset($counts->publish) ? (int) $counts->publish : 0;
        $draft = isset($counts->draft) ? (int) $counts->draft : 0;
        $args = [
            'post_type' => 'product',
            'post_status' => ['publish', 'draft', 'pending', 'private', self::ARCHIVED_STATUS],
            'posts_per_page' => 30,
            'paged' => $current_page,
            'orderby' => 'modified',
            'order' => 'DESC',
            's' => $search,
        ];
        if ($status_filter !== 'all' && in_array($status_filter, ['publish','draft','pending','private',self::ARCHIVED_STATUS], true)) {
            $args['post_status'] = [$status_filter];
        }
        if ($category_filter) {
            $args['tax_query'] = [[
                'taxonomy' => 'product_cat',
                'field' => 'term_id',
                'terms' => $category_filter,
            ]];
        }
        $sku_search_filter = null;
        if ($search !== '') {
            global $wpdb;
            $sku_like = '%' . $wpdb->esc_like($search) . '%';
            $sku_search_filter = function($search_sql, $wp_query) use ($wpdb, $sku_like) {
                if (!$wp_query->get('sscm_catalog_search')) return $search_sql;
                $base_search = preg_replace('/^\\s*AND\\s*/', '', $search_sql);
                if ($base_search === '') $base_search = '1=0';
                $sku_condition = $wpdb->prepare(
                    "EXISTS (SELECT 1 FROM {$wpdb->postmeta} sscm_sku_meta WHERE sscm_sku_meta.post_id = {$wpdb->posts}.ID AND sscm_sku_meta.meta_key = '_sku' AND sscm_sku_meta.meta_value LIKE %s)",
                    $sku_like
                );
                return ' AND ((' . $base_search . ') OR ' . $sku_condition . ')';
            };
            $args['sscm_catalog_search'] = true;
            add_filter('posts_search', $sku_search_filter, 10, 2);
        }
        $query = new WP_Query($args);
        if ($sku_search_filter) remove_filter('posts_search', $sku_search_filter, 10);
        echo '<div class="sscm-cards"><div class="sscm-card">محصولات منتشرشده<strong>' . esc_html((string) $published) . '</strong></div><div class="sscm-card">پیش‌نویس‌ها<strong>' . esc_html((string) $draft) . '</strong></div><div class="sscm-card">نمایش فهرست<strong>' . esc_html((string) $query->found_posts) . '</strong></div></div>';
        echo '<form class="sscm-toolbar" method="get"><input type="hidden" name="page" value="' . esc_attr(self::MENU_SLUG) . '"><input type="search" name="s" placeholder="جست‌وجوی نام یا SKU" value="' . esc_attr($search) . '">';
        echo '<select name="state"><option value="all">همه وضعیت‌ها</option>';
        $states = ['publish'=>'منتشرشده','draft'=>'پیش‌نویس','pending'=>'در انتظار','private'=>'خصوصی',self::ARCHIVED_STATUS=>'بایگانی‌شده'];
        foreach ($states as $key=>$label) {
            echo '<option value="' . esc_attr($key) . '" ' . selected($status_filter,$key,false) . '>' . esc_html($label) . '</option>';
        }
        echo '</select><select name="product_cat"><option value="0">همه دسته‌ها</option>';
        $available_categories = get_terms(['taxonomy'=>'product_cat','hide_empty'=>false]);
        if (is_wp_error($available_categories)) $available_categories = [];
        foreach ($available_categories as $term) {
            echo '<option value="' . esc_attr((string)$term->term_id) . '" ' . selected($category_filter,(int)$term->term_id,false) . '>' . esc_html($term->name) . '</option>';
        }
        echo '</select><button class="button">اعمال فیلتر</button></form>';

        echo '<details class="sscm-panel" style="margin:14px 0"><summary><strong>افزودن دسته‌بندی</strong></summary><form method="post" class="sscm-toolbar">';
        wp_nonce_field('sscm_add_category', 'sscm_category_nonce');
        echo '<input type="text" name="sscm_category_name" placeholder="نام دسته‌بندی جدید" required><button class="button" type="submit" name="sscm_add_category" value="1">ثبت دسته‌بندی</button></form></details>';
        echo '<div class="sscm-list">';
        if ($query->have_posts()) {
            while ($query->have_posts()) {
                $query->the_post();
                $id = get_the_ID();
                $image = get_the_post_thumbnail_url($id, 'thumbnail');
                $status = get_post_status_object(get_post_status($id));
                $cats = get_the_terms($id, 'product_cat');
                $cat_names = (!is_wp_error($cats) && $cats) ? implode('، ', wp_list_pluck($cats, 'name')) : 'بدون دسته';
                echo '<article class="sscm-panel sscm-item"><img class="sscm-thumb" src="' . esc_url($image ?: wc_placeholder_img_src()) . '" alt=""><div class="sscm-item-main"><strong>' . esc_html(get_the_title()) . '</strong><span class="sscm-muted">' . esc_html($cat_names) . ' · ' . esc_html($status ? $status->label : '') . ' · ' . esc_html(get_the_modified_date()) . '</span><div><a class="button button-small" href="' . esc_url(self::page_url(['product_id'=>$id])) . '">ویرایش</a></div></div></article>';
            }
            wp_reset_postdata();
        } else {
            echo '<div class="sscm-panel">محصولی با این مشخصات پیدا نشد.</div>';
        }
        echo '</div>';
        if ($query->max_num_pages > 1) {
            $pagination = paginate_links([
                'base' => add_query_arg('sscm_page', '%#%', self::page_url([
                    's' => $search,
                    'state' => $status_filter,
                    'product_cat' => $category_filter,
                ])),
                'format' => '',
                'current' => $current_page,
                'total' => (int) $query->max_num_pages,
                'type' => 'list',
            ]);
            if ($pagination) echo '<nav class="sscm-pagination" aria-label="صفحه‌بندی محصولات">' . wp_kses_post($pagination) . '</nav>';
        }
    }

    private static function render_editor(int $product_id): void {
        $product = $product_id ? get_post($product_id) : null;
        if ($product_id && (!$product || $product->post_type !== 'product')) {
            echo '<div class="notice notice-error"><p>محصول موردنظر پیدا نشد.</p></div>';
            return;
        }
        if ($product_id && !current_user_can('edit_post', $product_id)) {
            wp_die('شما اجازه ویرایش این محصول را ندارید.', 403);
        }
        $name = $product ? $product->post_title : '';
        $short = $product ? $product->post_excerpt : '';
        $description = $product ? $product->post_content : '';
        $slug = $product ? $product->post_name : '';
        $status = $product ? $product->post_status : 'draft';
        $featured = $product_id ? get_post_thumbnail_id($product_id) : 0;
        $gallery_meta = $product_id ? get_post_meta($product_id, '_product_image_gallery', true) : '';
        $gallery_ids = is_string($gallery_meta)
            ? array_filter(array_map('absint', explode(',', $gallery_meta)))
            : [];
        $sku = $product_id ? get_post_meta($product_id, '_sku', true) : '';
        $seo_title = $product_id ? get_post_meta($product_id, self::META_SEO_TITLE, true) : '';
        $seo_desc = $product_id ? get_post_meta($product_id, self::META_SEO_DESCRIPTION, true) : '';
        $alt = $product_id ? get_post_meta($product_id, self::META_IMAGE_ALT, true) : '';
        $selected_cats = $product_id ? wp_get_object_terms($product_id, 'product_cat', ['fields'=>'ids']) : [];
        if (is_wp_error($selected_cats)) $selected_cats = [];

        echo '<div class="sscm-panel" style="margin-top:18px"><h2>' . ($product_id ? 'ویرایش محصول' : 'افزودن محصول') . '</h2>';
        echo '<form class="sscm-form" method="post">';
        wp_nonce_field(self::NONCE_ACTION, 'sscm_nonce');
        echo '<input type="hidden" name="sscm_product_id" value="' . esc_attr((string)$product_id) . '">';
        echo '<div class="sscm-field"><label for="sscm-name">نام محصول *</label><input id="sscm-name" name="post_title" type="text" required value="' . esc_attr($name) . '"></div>';
        echo '<div class="sscm-field"><label for="sscm-slug">آدرس محصول (لاتین یا فارسی)</label><input id="sscm-slug" name="post_name" type="text" value="' . esc_attr($slug) . '"><small>تغییر آدرس محصول منتشرشده ممکن است به تغییر مسیر نیاز داشته باشد.</small></div>';
        echo '<div class="sscm-field"><label for="sscm-sku">شناسه / SKU (اختیاری)</label><input id="sscm-sku" name="sku" type="text" value="' . esc_attr($sku) . '"></div>';
        echo '<div class="sscm-field"><label for="sscm-cats">دسته‌بندی *</label><select id="sscm-cats" name="product_cat[]" multiple required>';
        $available_categories = get_terms(['taxonomy'=>'product_cat','hide_empty'=>false]);
        if (is_wp_error($available_categories)) $available_categories = [];
        foreach ($available_categories as $term) {
            echo '<option value="' . esc_attr((string)$term->term_id) . '" ' . selected(in_array((int)$term->term_id,$selected_cats,true),true,false) . '>' . esc_html($term->name) . '</option>';
        }
        echo '</select><small>برای ساخت دسته جدید، از بخش دسته‌بندی‌های ووکامرس و با دسترسی مدیر سایت استفاده کنید.</small></div>';
        $attribute_lines = [];
        if ($product_id && function_exists('wc_get_product')) {
            $wc_product = wc_get_product($product_id);
            if ($wc_product) {
                foreach ($wc_product->get_attributes() as $attribute) {
                    if ($attribute instanceof WC_Product_Attribute && !$attribute->is_taxonomy()) {
                        $attribute_lines[] = $attribute->get_name() . ': ' . implode('، ', $attribute->get_options());
                    }
                }
            }
        }
        echo '<div class="sscm-field"><label for="sscm-attributes">ویژگی‌ها و مشخصات فنی (هر خط: ویژگی: مقدار)</label><textarea id="sscm-attributes" name="product_attributes" placeholder="عرض دک: ۸ اینچ&#10;قطر چرخ: ۵۴ میلی‌متر">' . esc_textarea(implode("\n", $attribute_lines)) . '</textarea><small>فقط مشخصات تأییدشده را وارد کنید.</small></div>';
        echo '<div class="sscm-field"><label for="sscm-short">توضیح کوتاه</label><textarea id="sscm-short" name="post_excerpt">' . esc_textarea($short) . '</textarea></div>';
        echo '<div class="sscm-field"><label for="sscm-desc">توضیحات محصول</label><textarea id="sscm-desc" name="post_content" rows="8">' . esc_textarea($description) . '</textarea></div>';
        echo '<div class="sscm-field"><label>تصویر اصلی</label><input type="hidden" id="sscm-featured-id" name="featured_image_id" value="' . esc_attr((string)$featured) . '"><img id="sscm-featured-preview" src="' . esc_url($featured ? wp_get_attachment_image_url($featured,'medium') : '') . '" style="display:' . ($featured ? 'block':'none') . ';max-width:180px;height:auto;margin:8px 0" alt=""><button type="button" class="button" id="sscm-featured">انتخاب / تغییر تصویر اصلی</button></div>';
        $gallery_alts = get_post_meta($product_id, self::META_GALLERY_ALTS, true);
        if (!is_array($gallery_alts)) $gallery_alts = [];
        $gallery_items = array_values(array_filter(array_map(function($gid) use ($gallery_alts) {
            $src = wp_get_attachment_image_url($gid, 'thumbnail');
            return $src ? [
                'id' => (int) $gid,
                'url' => $src,
                'alt' => isset($gallery_alts[$gid]) && is_scalar($gallery_alts[$gid])
                    ? sanitize_text_field((string) $gallery_alts[$gid])
                    : '',
            ] : null;
        }, $gallery_ids)));
        echo '<div class="sscm-field"><label>گالری تصاویر (برای تغییر ترتیب، تصاویر را بکشید)</label><input type="hidden" id="sscm-gallery-ids" name="gallery_ids" value="' . esc_attr(implode(',', $gallery_ids)) . '"><input type="hidden" id="sscm-gallery-alt-json" name="gallery_alt_json" value="' . esc_attr(wp_json_encode($gallery_alts)) . '"><div id="sscm-gallery" class="sscm-gallery" data-items="' . esc_attr(wp_json_encode($gallery_items)) . '"></div><button type="button" class="button" id="sscm-gallery-add">افزودن تصاویر گالری</button></div>';
        echo '<div class="sscm-field"><label for="sscm-alt">متن جایگزین تصویر اصلی *</label><input id="sscm-alt" name="image_alt" type="text" value="' . esc_attr($alt) . '" placeholder="توصیف واقعی تصویر" required></div>';
        echo '<details class="sscm-field" open><summary><strong>سئوی محصول</strong></summary><label for="sscm-seo-title">عنوان سئو</label><input id="sscm-seo-title" name="seo_title" type="text" value="' . esc_attr($seo_title ?: $name) . '"><label for="sscm-seo-description">توضیحات متا</label><textarea id="sscm-seo-description" name="seo_description">' . esc_textarea($seo_desc) . '</textarea></details>';
        echo '<div class="sscm-field"><label for="sscm-status">وضعیت</label><select id="sscm-status" name="post_status">';
        $allowed = ['draft'=>'پیش‌نویس'];
        if (current_user_can('publish_products')) $allowed['publish']='انتشار';
        $allowed[self::ARCHIVED_STATUS]='بایگانی';
        foreach ($allowed as $key=>$label) echo '<option value="' . esc_attr($key) . '" ' . selected($status,$key,false) . '>' . esc_html($label) . '</option>';
        echo '</select></div>';
        if ($product_id && $status === 'publish') {
            $preview_url = get_preview_post_link($product_id);
            if ($preview_url) echo '<p><a class="button" target="_blank" rel="noopener noreferrer" href="' . esc_url($preview_url) . '">پیش‌نمایش محصول</a></p>';
        }
        echo '<div class="sscm-actions"><button type="submit" name="sscm_save" value="1" class="button button-primary button-hero">ذخیره تغییرات</button><a class="button" href="' . esc_url(self::page_url()) . '">بازگشت به فهرست</a></div>';
        echo '</form></div>';
    }

    public static function handle_save(): void {
        if (isset($_POST['sscm_add_category'])) {
            if (!self::can_manage() || !current_user_can('manage_product_terms')) wp_die('اجازه مدیریت دسته‌بندی‌ها را ندارید.', 403);
            if (!isset($_POST['sscm_category_nonce']) || !is_string($_POST['sscm_category_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sscm_category_nonce'])), 'sscm_add_category')) wp_die('درخواست معتبر نیست.', 403);
            if (isset($_POST['sscm_category_name']) && !is_string($_POST['sscm_category_name'])) wp_die('نام دسته‌بندی معتبر نیست.', 400);
            $name = isset($_POST['sscm_category_name']) ? sanitize_text_field(wp_unslash($_POST['sscm_category_name'])) : '';
            if ($name === '') wp_die('نام دسته‌بندی الزامی است.', 400);
            $created = wp_insert_term($name, 'product_cat');
            if (is_wp_error($created) && $created->get_error_code() !== 'term_exists') wp_die(esc_html($created->get_error_message()), 400);
            wp_safe_redirect(self::page_url());
            exit;
        }
        if (!isset($_POST['sscm_save'])) return;
        if (!self::can_manage()) wp_die('دسترسی غیرمجاز.', 403);
        if (!isset($_POST['sscm_nonce']) || !is_string($_POST['sscm_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sscm_nonce'])), self::NONCE_ACTION)) {
            wp_die('درخواست معتبر نیست. صفحه را تازه‌سازی و دوباره تلاش کنید.', 403);
        }
        if (!class_exists('WooCommerce')) wp_die('WooCommerce فعال نیست.', 400);

        self::validate_scalar_post_fields([
            'sscm_product_id', 'post_title', 'featured_image_id', 'image_alt',
            'post_status', 'sku', 'gallery_ids', 'gallery_alt_json',
            'post_name', 'post_excerpt', 'post_content', 'product_attributes',
            'seo_title', 'seo_description',
        ]);
        if (isset($_POST['product_cat'])) {
            if (!is_array($_POST['product_cat'])) wp_die('ساختار دسته‌بندی معتبر نیست.', 400);
            foreach ($_POST['product_cat'] as $term_value) {
                if (!is_string($term_value) && !is_numeric($term_value)) {
                    wp_die('شناسه دسته‌بندی معتبر نیست.', 400);
                }
            }
        }

        $id = isset($_POST['sscm_product_id']) ? absint($_POST['sscm_product_id']) : 0;
        if ($id && (!current_user_can('edit_post', $id) || get_post_type($id) !== 'product')) wp_die('اجازه ویرایش این محصول را ندارید.', 403);
        if (!$id && !current_user_can('edit_products')) wp_die('اجازه ساخت محصول را ندارید.', 403);

        $title = isset($_POST['post_title']) ? sanitize_text_field(wp_unslash($_POST['post_title'])) : '';
        $category_ids = isset($_POST['product_cat']) ? array_values(array_filter(array_map('absint', (array)$_POST['product_cat']))) : [];
        $featured_id = isset($_POST['featured_image_id']) ? absint($_POST['featured_image_id']) : 0;
        $image_alt = isset($_POST['image_alt']) ? sanitize_text_field(wp_unslash($_POST['image_alt'])) : '';
        $status = isset($_POST['post_status']) ? sanitize_key($_POST['post_status']) : 'draft';
        $allowed_statuses = ['draft', self::ARCHIVED_STATUS];
        if (current_user_can('publish_products')) $allowed_statuses[] = 'publish';
        if (!in_array($status, $allowed_statuses, true)) $status = 'draft';

        if ($title === '') wp_die('نام محصول الزامی است.', 400);
        if (isset($_POST['sku'])) {
            $candidate_sku = sanitize_text_field(wp_unslash($_POST['sku']));
            if ($candidate_sku !== '') {
                $sku_owner = wc_get_product_id_by_sku($candidate_sku);
                if ($sku_owner && (int) $sku_owner !== (int) $id) wp_die('این SKU قبلاً برای محصول دیگری ثبت شده است.', 400);
            }
        }
        if (!$category_ids) wp_die('حداقل یک دسته‌بندی انتخاب کنید.', 400);
        if (!current_user_can('assign_product_terms')) {
            wp_die('اجازه تخصیص دسته‌بندی به محصول را ندارید.', 403);
        }
        foreach ($category_ids as $term_id) {
            if (!term_exists($term_id, 'product_cat')) wp_die('دسته‌بندی انتخاب‌شده معتبر نیست.', 400);
        }
        if ($status === 'publish' && (!$featured_id || !$image_alt)) {
            wp_die('برای انتشار، تصویر اصلی و متن جایگزین آن الزامی است.', 400);
        }
        if ($featured_id && !self::can_use_catalog_image($featured_id)) {
            wp_die('اجازه استفاده از تصویر اصلی انتخاب‌شده را ندارید یا فایل تصویر معتبر نیست.', 403);
        }

        $gallery_raw = isset($_POST['gallery_ids']) ? sanitize_text_field(wp_unslash($_POST['gallery_ids'])) : '';
        $gallery_ids = $gallery_raw === '' ? [] : array_values(array_unique(array_filter(array_map('absint', explode(',', $gallery_raw)))));
        foreach ($gallery_ids as $attachment_id) {
            if (!self::can_use_catalog_image($attachment_id)) {
                wp_die('یکی از تصاویر گالری معتبر نیست یا اجازه استفاده از آن را ندارید.', 403);
            }
        }
        if ($featured_id && in_array($featured_id, $gallery_ids, true)) {
            $gallery_ids = array_values(array_diff($gallery_ids, [$featured_id]));
        }

        $gallery_alt_json = isset($_POST['gallery_alt_json']) ? wp_unslash($_POST['gallery_alt_json']) : '{}';
        $raw_gallery_alts = json_decode($gallery_alt_json, true);
        if (!is_array($raw_gallery_alts)) wp_die('اطلاعات متن جایگزین گالری معتبر نیست.', 400);
        $gallery_alt_map = [];
        foreach ($gallery_ids as $attachment_id) {
            $raw_alt = isset($raw_gallery_alts[(string) $attachment_id]) ? $raw_gallery_alts[(string) $attachment_id] : '';
            if (!is_string($raw_alt) && !is_numeric($raw_alt)) {
                wp_die('متن جایگزین یکی از تصاویر گالری معتبر نیست.', 400);
            }
            $gallery_alt_map[$attachment_id] = sanitize_text_field((string) $raw_alt);
            if ($status === 'publish' && $gallery_alt_map[$attachment_id] === '') {
                wp_die('برای انتشار، متن جایگزین تمام تصاویر گالری الزامی است.', 400);
            }
        }

        $post_data = [
            'post_type' => 'product',
            'post_title' => $title,
            'post_name' => isset($_POST['post_name']) ? sanitize_title(wp_unslash($_POST['post_name'])) : '',
            'post_excerpt' => isset($_POST['post_excerpt']) ? wp_kses_post(wp_unslash($_POST['post_excerpt'])) : '',
            'post_content' => isset($_POST['post_content']) ? wp_kses_post(wp_unslash($_POST['post_content'])) : '',
            // Keep the post non-public until every WooCommerce and
            // product-specific metadata write has completed successfully.
            'post_status' => 'draft',
        ];
        if ($id) $post_data['ID'] = $id;
        $saved_id = wp_insert_post($post_data, true);
        if (is_wp_error($saved_id)) {
            wp_die(esc_html($saved_id->get_error_message()), 400);
        }
        if ((int) $saved_id <= 0) {
            wp_die('ساخت یا ذخیره اولیه محصول ناموفق بود.', 500);
        }

        $assigned_terms = wp_set_object_terms($saved_id, $category_ids, 'product_cat');
        if (is_wp_error($assigned_terms)) {
            self::force_draft((int) $saved_id);
            wp_die(esc_html($assigned_terms->get_error_message()), 400);
        }
        $stored_terms = wp_get_object_terms($saved_id, 'product_cat', ['fields' => 'ids']);
        $stored_terms = is_wp_error($stored_terms) ? [] : array_map('intval', $stored_terms);
        $expected_terms = array_map('intval', $category_ids);
        sort($stored_terms);
        sort($expected_terms);
        if ($stored_terms !== $expected_terms) {
            self::force_draft((int) $saved_id);
            wp_die('ذخیره دسته‌بندی محصول کامل نشد؛ محصول در حالت پیش‌نویس باقی ماند.', 500);
        }

        if ($featured_id) {
            set_post_thumbnail($saved_id, $featured_id);
            // Keep product-specific alt text in product meta; do not overwrite
            // the shared attachment alt text used by other products.
            if ((int) get_post_thumbnail_id($saved_id) !== $featured_id) {
                self::force_draft((int) $saved_id);
                wp_die('ذخیره تصویر اصلی کامل نشد؛ محصول در حالت پیش‌نویس باقی ماند.', 500);
            }
        } else {
            delete_post_thumbnail($saved_id);
            if (get_post_thumbnail_id($saved_id)) {
                self::force_draft((int) $saved_id);
                wp_die('حذف تصویر اصلی کامل نشد؛ محصول در حالت پیش‌نویس باقی ماند.', 500);
            }
        }

        $gallery_value = implode(',', $gallery_ids);
        update_post_meta($saved_id, '_product_image_gallery', $gallery_value);
        if ((string) get_post_meta($saved_id, '_product_image_gallery', true) !== $gallery_value) {
            self::force_draft((int) $saved_id);
            wp_die('ذخیره گالری تصاویر کامل نشد؛ محصول در حالت پیش‌نویس باقی ماند.', 500);
        }

        try {
            $wc_product = wc_get_product($saved_id);
            if (!$wc_product) {
                throw new RuntimeException('WooCommerce product could not be loaded.');
            }

            $attributes = [];
            $raw_attributes = isset($_POST['product_attributes']) ? sanitize_textarea_field(wp_unslash($_POST['product_attributes'])) : '';
            foreach (preg_split('/\r\n|\r|\n/', $raw_attributes) as $line) {
                if (strpos($line, ':') === false) continue;
                [$attribute_name, $attribute_value] = array_map('trim', explode(':', $line, 2));
                if ($attribute_name === '' || $attribute_value === '') continue;
                $attribute = new WC_Product_Attribute();
                $attribute->set_name($attribute_name);
                $attribute->set_options(array_map('trim', explode(',', str_replace('،', ',', $attribute_value))));
                $attribute->set_position(count($attributes));
                $attribute->set_visible(true);
                $attribute->set_variation(false);
                $attributes[] = $attribute;
            }
            $wc_product->set_attributes($attributes);

            // Keep the exact expected attribute values for a post-save read-back.
            $expected_attributes = [];
            foreach ($attributes as $attribute) {
                $expected_attributes[$attribute->get_name()] = array_values(array_map('strval', $attribute->get_options()));
            }

            // Use WooCommerce CRUD for SKU writes so lookup data stays synchronized.
            $sku = isset($_POST['sku']) ? sanitize_text_field(wp_unslash($_POST['sku'])) : '';
            $wc_product->set_sku($sku);
            $wc_product->save();

            $verified_product = wc_get_product($saved_id);
            if (!$verified_product || (string) $verified_product->get_sku() !== $sku) {
                throw new RuntimeException('WooCommerce product data did not persist.');
            }
            $verified_attributes = [];
            foreach ($verified_product->get_attributes() as $verified_attribute) {
                if ($verified_attribute instanceof WC_Product_Attribute && !$verified_attribute->is_taxonomy()) {
                    $verified_attributes[$verified_attribute->get_name()] = array_values(array_map('strval', $verified_attribute->get_options()));
                }
            }
            if ($verified_attributes !== $expected_attributes) {
                throw new RuntimeException('WooCommerce product attributes did not persist.');
            }
        } catch (Throwable $error) {
            self::force_draft((int) $saved_id);
            wp_die('ذخیره اطلاعات محصول در ووکامرس ناموفق بود. محصول به پیش‌نویس برگشت.', 500);
        }

        $seo_title = isset($_POST['seo_title']) ? sanitize_text_field(wp_unslash($_POST['seo_title'])) : '';
        $seo_description = isset($_POST['seo_description']) ? sanitize_textarea_field(wp_unslash($_POST['seo_description'])) : '';
        update_post_meta($saved_id, self::META_IMAGE_ALT, $image_alt);
        update_post_meta($saved_id, self::META_SEO_TITLE, $seo_title);
        update_post_meta($saved_id, self::META_SEO_DESCRIPTION, $seo_description);
        update_post_meta($saved_id, self::META_GALLERY_ALTS, $gallery_alt_map);
        $verified_gallery_alts = get_post_meta($saved_id, self::META_GALLERY_ALTS, true);
        if (
            (string) get_post_meta($saved_id, self::META_IMAGE_ALT, true) !== $image_alt ||
            (string) get_post_meta($saved_id, self::META_SEO_TITLE, true) !== $seo_title ||
            (string) get_post_meta($saved_id, self::META_SEO_DESCRIPTION, true) !== $seo_description ||
            !is_array($verified_gallery_alts) ||
            $verified_gallery_alts !== $gallery_alt_map
        ) {
            self::force_draft((int) $saved_id);
            wp_die('ذخیره اطلاعات تکمیلی محصول کامل نشد؛ محصول در حالت پیش‌نویس باقی ماند.', 500);
        }

        // Publish/archive only after the complete save path has succeeded.
        $final_status = wp_update_post([
            'ID' => $saved_id,
            'post_status' => $status,
        ], true);
        if (
            is_wp_error($final_status) ||
            (int) $final_status !== (int) $saved_id ||
            get_post_status($saved_id) !== $status
        ) {
            self::force_draft((int) $saved_id);
            wp_die('تغییر وضعیت محصول تأیید نشد؛ محصول به پیش‌نویس برگشت.', 500);
        }

        wp_safe_redirect(self::page_url(['product_id'=>$saved_id,'sscm_saved'=>1]));
        exit;
    }

    private static function page_url(array $args = []): string {
        return add_query_arg(array_merge(['page'=>self::MENU_SLUG], $args), admin_url('admin.php'));
    }

    public static function manager_login_redirect(string $redirect_to, string $requested, $user): string {
        if ($user instanceof WP_User && in_array('catalog_manager', (array)$user->roles, true)) {
            return self::page_url();
        }
        return $redirect_to;
    }

    public static function restrict_manager_admin(): void {
        if (!is_admin() || !self::is_catalog_manager()) {
            return;
        }

        // admin-ajax.php is not a blanket exception: allow only the core media
        // actions needed by the catalog picker/uploader. Other AJAX actions
        // must not become an alternate route into unrelated admin features.
        if (defined('DOING_AJAX') && DOING_AJAX) {
            $allowed_ajax_actions = [
                'query-attachments',
                'get-attachment',
                'upload-attachment',
            ];
            $ajax_action = isset($_REQUEST['action']) && is_string($_REQUEST['action'])
                ? sanitize_key(wp_unslash($_REQUEST['action']))
                : '';
            if (!in_array($ajax_action, $allowed_ajax_actions, true) || !current_user_can('upload_files')) {
                wp_die('دسترسی به این عملیات مجاز نیست.', 403);
            }
            return;
        }

        global $pagenow;
        $allowed = ['admin.php', 'profile.php', 'async-upload.php'];
        if (in_array($pagenow, $allowed, true)) {
            if ($pagenow === 'admin.php' && (!isset($_GET['page']) || !is_string($_GET['page']) || sanitize_key(wp_unslash($_GET['page'])) !== self::MENU_SLUG)) {
                wp_safe_redirect(self::page_url());
                exit;
            }
            return;
        }
        wp_safe_redirect(self::page_url());
        exit;
    }

    /**
     * Allow catalog managers to browse the shared media library without
     * granting edit_others_posts or attachment-edit/delete capabilities.
     * The picker remains read-only; product-specific image use is validated
     * again by can_use_catalog_image() during product save.
     */
    public static function allow_shared_media_query(array $query): array {
        if (self::is_catalog_manager() && current_user_can('upload_files')) {
            unset($query['author']);
        }
        return $query;
    }

    /**
     * Keep catalog managers inside the purpose-built admin interface.
     * The custom editor uses admin-post form handling and core media AJAX;
     * it does not need REST write access. Blocking authenticated REST writes
     * prevents alternate product/media mutation paths from bypassing the
     * plugin's validation and publication safeguards.
     */
    public static function restrict_manager_rest_api($result, $server, $request) {
        if (!self::is_catalog_manager() || !($request instanceof WP_REST_Request)) {
            return $result;
        }

        $method = strtoupper($request->get_method());
        if (!in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
            return new WP_Error(
                'sscm_rest_write_forbidden',
                'برای تغییر اطلاعات از پنل مدیریت کاتالوگ استفاده کنید.',
                ['status' => 403]
            );
        }

        return $result;
    }

    public static function remove_admin_bar_items($bar): void {
        if (!self::is_catalog_manager()) return;
        foreach (['wp-logo','site-name','updates','comments','new-content','customize'] as $node) {
            $bar->remove_node($node);
        }
    }
}

register_activation_hook(__FILE__, ['Skate_Shop_Catalog_Manager', 'activate']);
register_deactivation_hook(__FILE__, ['Skate_Shop_Catalog_Manager', 'deactivate']);
Skate_Shop_Catalog_Manager::boot();
