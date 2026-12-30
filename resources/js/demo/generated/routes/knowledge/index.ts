import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Knowledge\DocumentController::index
* @see app/Http/Controllers/Knowledge/DocumentController.php:22
* @route '/knowledge'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/knowledge',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::index
* @see app/Http/Controllers/Knowledge/DocumentController.php:22
* @route '/knowledge'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::index
* @see app/Http/Controllers/Knowledge/DocumentController.php:22
* @route '/knowledge'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::index
* @see app/Http/Controllers/Knowledge/DocumentController.php:22
* @route '/knowledge'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::index
* @see app/Http/Controllers/Knowledge/DocumentController.php:22
* @route '/knowledge'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::index
* @see app/Http/Controllers/Knowledge/DocumentController.php:22
* @route '/knowledge'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::index
* @see app/Http/Controllers/Knowledge/DocumentController.php:22
* @route '/knowledge'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::store
* @see app/Http/Controllers/Knowledge/DocumentController.php:45
* @route '/knowledge'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/knowledge',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::store
* @see app/Http/Controllers/Knowledge/DocumentController.php:45
* @route '/knowledge'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::store
* @see app/Http/Controllers/Knowledge/DocumentController.php:45
* @route '/knowledge'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::store
* @see app/Http/Controllers/Knowledge/DocumentController.php:45
* @route '/knowledge'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::store
* @see app/Http/Controllers/Knowledge/DocumentController.php:45
* @route '/knowledge'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::show
* @see app/Http/Controllers/Knowledge/DocumentController.php:37
* @route '/knowledge/{document}'
*/
export const show = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/knowledge/{document}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::show
* @see app/Http/Controllers/Knowledge/DocumentController.php:37
* @route '/knowledge/{document}'
*/
show.url = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { document: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            document: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        document: typeof args.document === 'object'
        ? args.document.id
        : args.document,
    }

    return show.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::show
* @see app/Http/Controllers/Knowledge/DocumentController.php:37
* @route '/knowledge/{document}'
*/
show.get = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::show
* @see app/Http/Controllers/Knowledge/DocumentController.php:37
* @route '/knowledge/{document}'
*/
show.head = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::show
* @see app/Http/Controllers/Knowledge/DocumentController.php:37
* @route '/knowledge/{document}'
*/
const showForm = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::show
* @see app/Http/Controllers/Knowledge/DocumentController.php:37
* @route '/knowledge/{document}'
*/
showForm.get = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::show
* @see app/Http/Controllers/Knowledge/DocumentController.php:37
* @route '/knowledge/{document}'
*/
showForm.head = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::reindex
* @see app/Http/Controllers/Knowledge/DocumentController.php:78
* @route '/knowledge/{document}/reindex'
*/
export const reindex = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reindex.url(args, options),
    method: 'post',
})

reindex.definition = {
    methods: ["post"],
    url: '/knowledge/{document}/reindex',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::reindex
* @see app/Http/Controllers/Knowledge/DocumentController.php:78
* @route '/knowledge/{document}/reindex'
*/
reindex.url = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { document: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            document: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        document: typeof args.document === 'object'
        ? args.document.id
        : args.document,
    }

    return reindex.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::reindex
* @see app/Http/Controllers/Knowledge/DocumentController.php:78
* @route '/knowledge/{document}/reindex'
*/
reindex.post = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reindex.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::reindex
* @see app/Http/Controllers/Knowledge/DocumentController.php:78
* @route '/knowledge/{document}/reindex'
*/
const reindexForm = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reindex.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::reindex
* @see app/Http/Controllers/Knowledge/DocumentController.php:78
* @route '/knowledge/{document}/reindex'
*/
reindexForm.post = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reindex.url(args, options),
    method: 'post',
})

reindex.form = reindexForm

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::destroy
* @see app/Http/Controllers/Knowledge/DocumentController.php:88
* @route '/knowledge/{document}'
*/
export const destroy = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/knowledge/{document}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::destroy
* @see app/Http/Controllers/Knowledge/DocumentController.php:88
* @route '/knowledge/{document}'
*/
destroy.url = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { document: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            document: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        document: typeof args.document === 'object'
        ? args.document.id
        : args.document,
    }

    return destroy.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::destroy
* @see app/Http/Controllers/Knowledge/DocumentController.php:88
* @route '/knowledge/{document}'
*/
destroy.delete = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::destroy
* @see app/Http/Controllers/Knowledge/DocumentController.php:88
* @route '/knowledge/{document}'
*/
const destroyForm = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Knowledge\DocumentController::destroy
* @see app/Http/Controllers/Knowledge/DocumentController.php:88
* @route '/knowledge/{document}'
*/
destroyForm.delete = (args: { document: number | { id: number } } | [document: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const knowledge = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    reindex: Object.assign(reindex, reindex),
    destroy: Object.assign(destroy, destroy),
}

export default knowledge